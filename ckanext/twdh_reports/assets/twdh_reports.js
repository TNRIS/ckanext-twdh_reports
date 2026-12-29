"use strict";

ckan.module('twdh_reports', function ($) {
    return {
        options: {
            reportsParams: null
        },

        initialize: function () {
            console.log('twdh_reports module initialized');
            
            // Debug logs
            console.log('Params:', this.options.reportsParams);

            if (!this.options.reportsParams || !this.options.reportsParams.collection) {
                console.error('No collection data available');
                return;
            }

            try {
                const collection = JSON.parse(this.options.reportsParams.collection);
                console.log('Collection data:', collection);

                const datatable = $(this.el).DataTable({
                    data: collection,
                    pageLength: 10,
                    stateSave: true,
                    orderCellsTop: true,
                    autoWidth: false,

                    language: {
                        lengthMenu: "Entries per Page _MENU_",
                        search: "Search:"
                    },
                    
                    // Column Definitions
                    columnDefs: [
                        {
                            targets: 0,
                            data: "name",
                            render: function(data) {
                                return data || 'Not Provided';
                            }
                        },
                        {
                            targets: 1,
                            data: "fullname",
                            render: function(data) {
                                return data || 'Not Provided';
                            }
                        },
                        {
                            targets: 2,
                            data: "title",
                            render: function(data) {
                  
                              return data.charAt(0).toUpperCase() + data.slice(1).toLowerCase();
                            }
                        },
                        {
                            targets: 3,
                            data: "email", 
                            className: "email-column",
                            width: "100px"
                        },
                        {
                            targets: 4,
                            data: "role",
                            render: function(data) {
                              if (!data) return 'Not Provided';
                              return data.charAt(0).toUpperCase() + data.slice(1).toLowerCase();
                            }
                        },
                        {
                            targets: 5,
                            data: "last_active",
                            render: function(data) {
                                if (!data) return 'Never';
                                return new Date(data).toLocaleString();
                            }
                        },
                        {
                            targets: 6,
                            data: "action",
                            orderable: false,
                            searchable: false,
                            render: function(data) {
                                return data || '<button class="btn btn-sm btn-outline-secondary">Action</button>';
                            }
                        }
                        
                    ],

                    
                    // DOM structure
                    dom: '<"row"<"col-sm-12 col-md-6"l><"col-sm-12 col-md-6"f>>' +
                         '<"row mt-1"<"col-sm-12 col-md-6"B>>' +
                         '<"row"<"col-sm-12"tr>>' +
                         '<"row"<"col-sm-12 col-md-5"i><"col-sm-12 col-md-7"p>>',

                    // Button configuration
                    buttons: [
                        {
                            extend: 'csv',
                            text: '<i class="fa fa-file-alt"></i> CSV',
                            className: 'btn btn-default',
                            exportOptions: {
                                columns: [0, 1, 2, 3, 4, 5]
                            }
                        },
                        {
                            extend: 'excel',
                            text: '<i class="fa fa-file-excel-o"></i> Excel',
                            className: 'btn btn-default',
                            exportOptions: {
                                columns: ':visible'
                            }
                        },
                        {
                            extend: 'pdf',
                            text: '<i class="fa fa-file-pdf-o"></i> PDF',
                            className: 'btn btn-default',
                            exportOptions: {
                                columns: ':visible'
                            }
                        },
                        {
                            extend: 'print',
                            text: '<i class="fa fa-print"></i> Print',
                            className: 'btn btn-default',
                            exportOptions: {
                                columns: [0, 1, 2, 3, 4, 5]
                            }
                        }
                    ],

                    // Initialize after table is ready
                    initComplete: function() {
                        const api = this.api();

                        // Add global search
                        const searchDiv = $('<div class="dataTables_filter"><label>Search: <input type="search" class="form-control form-control-sm" placeholder="Global search..."></label></div>')
                            .insertBefore($(api.table().container()).find('.dataTables_info'));

                        searchDiv.find('input').on('keyup change', function() {
                            api.search(this.value).draw();
                        });
                    }
                });

                // Store instance
                this.dataTable = datatable;

            } catch (error) {
                console.error('Error initializing DataTable:', error);
                console.error(error.stack);
            }
            
        },

        teardown: function() {
            if (this.dataTable) {
                this.dataTable.destroy();
            }
        }
    };
});

ckan.module('confirm-organization-status', function ($) {

    return {

        initialize: function () {

            this.el.on('submit', function (event) {

                if (!window.confirm($(this).data('message'))) {
                    event.preventDefault();
                    return;
                }

                $(this).find('button[type="submit"]').prop('disabled', true);

            });

        }

    };

});

ckan.module('twdh-organization-report', function ($) {

    return {

        initialize: function () {

            $(this.el).DataTable({

                pageLength: 10,
                stateSave: true,
                autoWidth: false,
                order: [[0, 'asc']],

                language: {
                    lengthMenu: "Entries per Page _MENU_",
                    search: "Search:"
                },

                columnDefs: [
                    {
                        targets: -1,
                        orderable: false,
                        searchable: false
                    }
                ],

                dom: '<"row"<"col-sm-12 col-md-6"l><"col-sm-12 col-md-6"f>>' +
                     '<"row mt-1"<"col-sm-12 col-md-6"B>>' +
                     '<"row"<"col-sm-12"tr>>' +
                     '<"row"<"col-sm-12 col-md-5"i><"col-sm-12 col-md-7"p>>',

                buttons: [
                    {
                        extend: 'csv',
                        text: '<i class="fa-solid fa-file-csv"></i> CSV',
                        className: 'btn btn-default',
                        exportOptions: {
                            columns: [0, 1, 2, 3]
                        }
                    },
                    {
                        extend: 'print',
                        text: '<i class="fa-solid fa-print"></i> Print',
                        className: 'btn btn-default',
                        exportOptions: {
                            columns: [0, 1, 2, 3]
                        }
                    }
                ]

            });

        }

    };

});