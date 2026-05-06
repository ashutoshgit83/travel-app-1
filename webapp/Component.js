sap.ui.define([
    "sap/ui/core/UIComponent",
    "sap/ui/model/json/JSONModel"
], function (UIComponent, JSONModel) {
    "use strict";

    return UIComponent.extend("travel.crud.Component", {
        metadata: {
            manifest: "json"
        },

        init: function () {
            UIComponent.prototype.init.apply(this, arguments);

            // App-wide view model
            var oViewModel = new JSONModel({
                busy: false,
                editMode: false
            });
            this.setModel(oViewModel, "appView");

            // Initialize router
            this.getRouter().initialize();
        }
    });
});
