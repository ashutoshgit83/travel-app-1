sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/m/MessageBox",
    "sap/m/MessageToast"
], function (Controller, JSONModel, Filter, FilterOperator, MessageBox, MessageToast) {
    "use strict";

    return Controller.extend("travel.crud.controller.TravelList", {

        onInit: function () {
            var oViewModel = new JSONModel({
                deleteEnabled: false,
                selectedPath: ""
            });
            this.getView().setModel(oViewModel, "listView");
        },

        onCreateTravel: function () {
            this.getOwnerComponent().getRouter().navTo("CreateTravel");
        },

        onItemPress: function (oEvent) {
            var oItem = oEvent.getSource();
            var oContext = oItem.getBindingContext();
            var sTravelId = oContext.getProperty("TravelID");

            this.getOwnerComponent().getRouter().navTo("TravelDetail", {
                travelId: sTravelId
            });
        },

        onSelectionChange: function (oEvent) {
            var oItem = oEvent.getParameter("listItem");
            var oViewModel = this.getView().getModel("listView");

            if (oItem) {
                oViewModel.setProperty("/deleteEnabled", true);
                oViewModel.setProperty("/selectedPath", oItem.getBindingContext().getPath());
            } else {
                oViewModel.setProperty("/deleteEnabled", false);
                oViewModel.setProperty("/selectedPath", "");
            }
        },

        onDeleteTravel: function () {
            var that = this;
            var oViewModel = this.getView().getModel("listView");
            var sPath = oViewModel.getProperty("/selectedPath");

            if (!sPath) {
                MessageToast.show("Please select a travel entry first.");
                return;
            }

            MessageBox.confirm("Are you sure you want to delete this travel entry?", {
                title: "Confirm Delete",
                onClose: function (oAction) {
                    if (oAction === MessageBox.Action.OK) {
                        that._deleteTravel(sPath);
                    }
                }
            });
        },

        _deleteTravel: function (sPath) {
            var that = this;
            var oModel = this.getView().getModel();
            var oContext = oModel.bindContext(sPath);

            oContext.requestObject().then(function () {
                oContext.delete().then(function () {
                    MessageToast.show("Travel deleted successfully.");
                    that.getView().getModel("listView").setProperty("/deleteEnabled", false);
                    that._refreshTable();
                }).catch(function (oError) {
                    MessageBox.error("Failed to delete: " + (oError.message || "Unknown error"));
                });
            });
        },

        onSearch: function (oEvent) {
            var sQuery = oEvent.getParameter("query") || oEvent.getParameter("newValue") || "";
            var oTable = this.byId("travelTable");
            var oBinding = oTable.getBinding("items");
            var aFilters = [];

            if (sQuery) {
                aFilters.push(new Filter({
                    filters: [
                        new Filter("Description", FilterOperator.Contains, sQuery),
                        new Filter("CustomerName", FilterOperator.Contains, sQuery)
                    ],
                    and: false
                }));
            }

            // Always include IsActiveEntity filter
            aFilters.push(new Filter("IsActiveEntity", FilterOperator.EQ, true));

            oBinding.filter(new Filter({ filters: aFilters, and: true }));
        },

        onRefresh: function () {
            this._refreshTable();
        },

        _refreshTable: function () {
            var oTable = this.byId("travelTable");
            var oBinding = oTable.getBinding("items");
            if (oBinding) {
                oBinding.refresh();
            }
        }
    });
});
