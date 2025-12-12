#!/usr/bin/env bash
# push images to registry (requires DOCKER_REGISTRY and IMAGE_TAG in env)
set -e
REG=${DOCKER_REGISTRY:-}
TAG=${IMAGE_TAG:-latest}
if [ -z "$REG" ]; then
echo "DOCKER_REGISTRY not set"
exit 1
fi


docker-compose build --parallel
# example: tag & push
# docker tag project_backend:latest ${REG}/project_backend:${TAG}
# docker push ${REG}/project_backend:${TAG}