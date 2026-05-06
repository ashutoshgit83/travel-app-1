sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox",
    "sap/m/MessageToast"
], function (Controller, JSONModel, MessageBox, MessageToast) {
    "use strict";

    return Controller.extend("travel.crud.controller.CreateTravel", {

        onInit: function () {
            var oViewModel = new JSONModel({
                busy: false,
                agencyId: "",
                customerId: "",
                description: "",
                beginDate: "",
                endDate: "",
                bookingFee: "",
                totalPrice: "",
                currencyCode: "USD"
            });
            this.getView().setModel(oViewModel, "createView");

            this.getOwnerComponent().getRouter()
                .getRoute("CreateTravel")
                .attachPatternMatched(this._onRouteMatched, this);
        },

        _onRouteMatched: function () {
            // Reset form on each navigation
            this._resetForm();
        },

        _resetForm: function () {
            var oViewModel = this.getView().getModel("createView");
            oViewModel.setProperty("/agencyId", "");
            oViewModel.setProperty("/customerId", "");
            oViewModel.setProperty("/description", "");
            oViewModel.setProperty("/beginDate", "");
            oViewModel.setProperty("/endDate", "");
            oViewModel.setProperty("/bookingFee", "");
            oViewModel.setProperty("/totalPrice", "");
            oViewModel.setProperty("/currencyCode", "USD");
            oViewModel.setProperty("/busy", false);
        },

        onNavBack: function () {
            this.getOwnerComponent().getRouter().navTo("TravelList");
        },

        onCancel: function () {
            this.onNavBack();
        },

        onSave: function () {
            var oViewModel = this.getView().getModel("createView");

            // Validate mandatory fields
            var sCustomerId = oViewModel.getProperty("/customerId");
            var sBeginDate = oViewModel.getProperty("/beginDate");
            var sEndDate = oViewModel.getProperty("/endDate");

            if (!sCustomerId || !sBeginDate || !sEndDate) {
                MessageBox.error("Please fill in all mandatory fields (Customer ID, Begin Date, End Date).");
                return;
            }

            // Build the travel payload
            var oNewTravel = {
                AgencyID: oViewModel.getProperty("/agencyId") || "",
                CustomerID: sCustomerId,
                Description: oViewModel.getProperty("/description") || "",
                BeginDate: sBeginDate,
                EndDate: sEndDate,
                BookingFee: parseFloat(oViewModel.getProperty("/bookingFee")) || 0,
                TotalPrice: parseFloat(oViewModel.getProperty("/totalPrice")) || 0,
                CurrencyCode: oViewModel.getProperty("/currencyCode") || "USD"
            };

            this._createTravel(oNewTravel);
        },

        _createTravel: function (oPayload) {
            var that = this;
            var oModel = this.getView().getModel();
            var oViewModel = this.getView().getModel("createView");

            oViewModel.setProperty("/busy", true);

            // Use OData V4 list binding to create
            var oListBinding = oModel.bindList("/Travel");
            var oContext = oListBinding.create(oPayload);

            // Wait for creation to complete
            oContext.created().then(function () {
                oViewModel.setProperty("/busy", false);
                MessageToast.show("Travel created successfully!");
                that.getOwnerComponent().getRouter().navTo("TravelList");
            }).catch(function (oError) {
                oViewModel.setProperty("/busy", false);
                MessageBox.error("Creation failed: " + (oError.message || "Unknown error"));
            });
        }
    });
});
