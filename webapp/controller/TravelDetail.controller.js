sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox",
    "sap/m/MessageToast"
], function (Controller, JSONModel, MessageBox, MessageToast) {
    "use strict";

    return Controller.extend("travel.crud.controller.TravelDetail", {

        onInit: function () {
            var oViewModel = new JSONModel({
                busy: false,
                editMode: false,
                travelId: ""
            });
            this.getView().setModel(oViewModel, "detailView");

            this.getOwnerComponent().getRouter()
                .getRoute("TravelDetail")
                .attachPatternMatched(this._onRouteMatched, this);
        },

        _onRouteMatched: function (oEvent) {
            var sTravelId = oEvent.getParameter("arguments").travelId;
            var oViewModel = this.getView().getModel("detailView");
            oViewModel.setProperty("/travelId", sTravelId);
            oViewModel.setProperty("/editMode", false);

            // Bind view to the Travel entity
            var sPath = "/Travel(TravelID='" + sTravelId + "',IsActiveEntity=true)";
            this.getView().bindElement({
                path: sPath,
                events: {
                    dataReceived: function () {
                        oViewModel.setProperty("/busy", false);
                    }
                }
            });
        },

        onNavBack: function () {
            var oViewModel = this.getView().getModel("detailView");
            if (oViewModel.getProperty("/editMode")) {
                // Discard any pending changes
                this.getView().getModel().resetChanges();
            }
            oViewModel.setProperty("/editMode", false);
            this.getOwnerComponent().getRouter().navTo("TravelList");
        },

        onEdit: function () {
            this.getView().getModel("detailView").setProperty("/editMode", true);
        },

        onCancelEdit: function () {
            // Reset pending OData V4 changes
            this.getView().getModel().resetChanges();
            this.getView().getModel("detailView").setProperty("/editMode", false);
        },

        onSave: function () {
            var that = this;
            var oModel = this.getView().getModel();
            var oViewModel = this.getView().getModel("detailView");

            oViewModel.setProperty("/busy", true);

            // Submit batch - OData V4 collects changes automatically
            oModel.submitBatch("$auto").then(function () {
                if (!oModel.hasPendingChanges()) {
                    oViewModel.setProperty("/editMode", false);
                    MessageToast.show("Travel updated successfully.");
                } else {
                    MessageBox.error("Save failed. Please check your input.");
                }
                oViewModel.setProperty("/busy", false);
            }).catch(function (oError) {
                oViewModel.setProperty("/busy", false);
                MessageBox.error("Error saving: " + (oError.message || "Unknown error"));
            });
        },

        onDelete: function () {
            var that = this;

            MessageBox.confirm("Are you sure you want to delete this travel?", {
                title: "Confirm Delete",
                onClose: function (oAction) {
                    if (oAction === MessageBox.Action.OK) {
                        that._executeDelete();
                    }
                }
            });
        },

        _executeDelete: function () {
            var that = this;
            var oContext = this.getView().getBindingContext();

            if (!oContext) {
                MessageBox.error("No travel entry bound.");
                return;
            }

            oContext.delete().then(function () {
                MessageToast.show("Travel deleted successfully.");
                that.getOwnerComponent().getRouter().navTo("TravelList");
            }).catch(function (oError) {
                MessageBox.error("Delete failed: " + (oError.message || "Unknown error"));
            });
        },

        // --- Actions ---

        onAcceptTravel: function () {
            this._executeAction("com.sap.gateway.srvd.zrap100_ui_travel_000.v0001.acceptTravel");
        },

        onRejectTravel: function () {
            this._executeAction("com.sap.gateway.srvd.zrap100_ui_travel_000.v0001.rejectTravel");
        },

        onCopyTravel: function () {
            var that = this;
            var oContext = this.getView().getBindingContext();

            if (!oContext) {
                MessageBox.error("No travel entry bound.");
                return;
            }

            var oAction = oContext.getModel().bindContext(
                "com.sap.gateway.srvd.zrap100_ui_travel_000.v0001.copyTravel(...)",
                oContext
            );

            oAction.execute().then(function (oNewContext) {
                MessageToast.show("Travel copied successfully!");
                // Navigate to the new copy
                that.getOwnerComponent().getRouter().navTo("TravelList");
            }).catch(function (oError) {
                MessageBox.error("Copy failed: " + (oError.message || "Unknown error"));
            });
        },

        _executeAction: function (sActionName) {
            var that = this;
            var oContext = this.getView().getBindingContext();

            if (!oContext) {
                MessageBox.error("No travel entry bound.");
                return;
            }

            var oAction = oContext.getModel().bindContext(
                sActionName + "(...)",
                oContext
            );

            oAction.execute().then(function () {
                MessageToast.show("Action executed successfully!");
                // Refresh the binding to see updated status
                that.getView().getElementBinding().refresh();
            }).catch(function (oError) {
                MessageBox.error("Action failed: " + (oError.message || "Unknown error"));
            });
        }
    });
});
