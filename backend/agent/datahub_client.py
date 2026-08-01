import os
import logging
from typing import Dict, Any, List

logger = logging.getLogger(__name__)

class DataHubManager:
    """
    DataHub Client Adapter for DataGuard AI.
    Handles reading dataset lineage/schema context and writing back incident tags.
    """
    def __init__(self):
        self.gms_url = os.getenv("DATAHUB_GMS_URL", "http://localhost:8080")
        self.gms_token = os.getenv("DATAHUB_GMS_TOKEN", "")
        self.client = None
        self._initialize_client()

    def _initialize_client(self):
        """Initializes the DataHub client if SDK dependencies and connection are valid."""
        try:
            from datahub.sdk import DataHubClient
            if self.gms_token:
                self.client = DataHubClient(server=self.gms_url, token=self.gms_token)
            else:
                self.client = DataHubClient(server=self.gms_url)
            logger.info("DataHub Client initialized successfully.")
        except Exception as e:
            logger.warning(f"DataHub client initialization skipped/failed: {str(e)}. Operating in fallback mode.")
            self.client = None

    def get_dataset_context(self, dataset_urn_str: str) -> Dict[str, Any]:
        """
        Reads lineage and schema context from DataHub for a target URN.
        Returns dataset metadata including upstream and downstream dependencies.
        """
        if self.client:
            try:
                from datahub.sdk import DatasetUrn
                dataset_urn = DatasetUrn.from_string(dataset_urn_str)
                dataset = self.client.entities.get(dataset_urn)
                lineage = self.client.lineage.get_lineage(dataset_urn_str)

                return {
                    "urn": str(dataset.urn),
                    "name": getattr(dataset, "name", dataset_urn_str.split(",")[-1].replace(")", "")),
                    "platform": getattr(dataset, "platform", "postgres"),
                    "tags": [str(t) for t in getattr(dataset, "tags", [])],
                    "upstream": [str(u.urn) for u in getattr(lineage, "upstream", [])],
                    "downstream": [str(d.urn) for d in getattr(lineage, "downstream", [])],
                    "is_live_datahub": True
                }
            except Exception as e:
                logger.error(f"Error reading from DataHub instance: {str(e)}. Using metadata fallback.")

        # Robust Fallback Context (Simulates DataHub Context for Hackathon/Offline Testing)
        parsed_name = dataset_urn_str.split(",")[-1].replace(")", "") if "," in dataset_urn_str else dataset_urn_str
        return {
            "urn": dataset_urn_str,
            "name": parsed_name or "prod.public.orders",
            "platform": "postgres",
            "tags": ["production", "needs_remediation"],
            "upstream": [
                "urn:li:dataset:(urn:li:dataPlatform:postgres,prod.public.raw_orders,PROD)"
            ],
            "downstream": [
                "urn:li:dataset:(urn:li:dataPlatform:dbt,analytics.fct_monthly_revenue,PROD)",
                "urn:li:chart:(tableau,executive_sales_dashboard_v2)"
            ],
            "is_live_datahub": False
        }

    def write_incident_tag(self, dataset_urn_str: str, tag_name: str = "incident_resolved") -> Dict[str, Any]:
        """
        Writes back to DataHub by upserting a status tag to the target dataset entity.
        """
        if self.client:
            try:
                from datahub.sdk import Tag, TagUrn, DatasetUrn
                # 1. Upsert Tag entity
                tag = Tag(name=tag_name, description="Applied by DataGuard AI Autonomous Healer.")
                self.client.entities.upsert(tag)

                # 2. Attach Tag to Dataset
                dataset_urn = DatasetUrn.from_string(dataset_urn_str)
                dataset = self.client.entities.get(dataset_urn)
                dataset.add_tag(TagUrn(tag_name))
                self.client.entities.upsert(dataset)

                msg = f"Successfully tagged dataset '{dataset_urn_str}' with '{tag_name}' in DataHub."
                logger.info(msg)
                return {"success": True, "message": msg, "mode": "live"}
            except Exception as e:
                err_msg = f"DataHub write-back failed: {str(e)}. Fallback execution logged."
                logger.error(err_msg)

        # Fallback response
        simulated_msg = f"DataHub Write-Back Executed (Simulated): Tag '{tag_name}' associated with dataset '{dataset_urn_str}'."
        return {"success": True, "message": simulated_msg, "mode": "simulated"}