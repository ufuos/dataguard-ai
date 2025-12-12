# backend/tests/test_core.py
from django.test import SimpleTestCase, RequestFactory
from django.http import HttpResponse

from core import utils, validators, exceptions
from core.middleware import ExceptionHandlingMiddleware, RequestLoggingMiddleware
from rest_framework.serializers import ValidationError as DRFValidationError


class UtilsTests(SimpleTestCase):
    def test_camel_to_snake(self):
        self.assertEqual(utils.camel_to_snake("CamelCaseTest"), "camel_case_test")
        self.assertEqual(utils.camel_to_snake("simpleTest"), "simple_test")

    def test_generate_uuid_str(self):
        uid = utils.generate_uuid_str()
        self.assertIsInstance(uid, str)
        self.assertEqual(len(uid), 36)

    def test_now_iso(self):
        iso = utils.now_iso()
        self.assertTrue(iso.endswith("Z"))


class ValidatorsTests(SimpleTestCase):
    def test_validate_non_empty_string_pass(self):
        validators.validate_non_empty_string("hello")

    def test_validate_non_empty_string_fail(self):
        with self.assertRaises(DRFValidationError):
            validators.validate_non_empty_string("   ")

    def test_slug_like_valid(self):
        validators.validate_slug_like("abc-123_def")

    def test_slug_like_invalid(self):
        with self.assertRaises(DRFValidationError):
            validators.validate_slug_like("bad slug!")

    def test_positive_int_pass(self):
        validators.validate_positive_int(0)
        validators.validate_positive_int(10)

    def test_positive_int_fail_non_int(self):
        with self.assertRaises(DRFValidationError):
            validators.validate_positive_int("notint")

    def test_positive_int_fail_negative(self):
        with self.assertRaises(DRFValidationError):
            validators.validate_positive_int(-1)


class ExceptionsTests(SimpleTestCase):
    def test_app_api_exception_to_dict(self):
        ex = exceptions.AppAPIException(message="oops", code="oops_code", extra={"x": 1})
        d = ex.to_dict()
        self.assertEqual(d["code"], "oops_code")
        self.assertEqual(d["message"], "oops")
        self.assertIn("extra", d)

    def test_subclass_status(self):
        nf = exceptions.NotFoundError()
        self.assertEqual(nf.status_code, 404)


class MiddlewareTests(SimpleTestCase):
    def setUp(self):
        self.factory = RequestFactory()

    def test_request_logging_middleware_calls_get_response(self):
        # The middleware is a simple pass-through; ensure process_response returns modified response.
        def get_response(request):
            return HttpResponse("ok", status=200)

        mw = RequestLoggingMiddleware(get_response=get_response)
        request = self.factory.get("/test")
        response = mw(request)
        self.assertEqual(response.status_code, 200)

    def test_exception_handling_middleware_app_exception(self):
        def get_response(request):
            raise exceptions.AppAPIException("bad", code="bad_code", status_code=400)

        mw = ExceptionHandlingMiddleware(get_response=get_response)
        request = self.factory.get("/test")
        response = mw(request)
        self.assertEqual(response.status_code, 400)
        # JSON content
        self.assertIn("error", response.content.decode())

    def test_exception_handling_middleware_unexpected(self):
        class MyErr(Exception):
            pass

        def get_response(request):
            raise MyErr("boom")

        mw = ExceptionHandlingMiddleware(get_response=get_response)
        request = self.factory.get("/test")
        response = mw(request)
        self.assertEqual(response.status_code, 500)
        self.assertIn("error", response.content.decode())
