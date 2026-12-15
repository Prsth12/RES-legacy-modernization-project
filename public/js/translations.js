/**
 * Reentry Application module
 *
 */
function config($translateProvider) {

    // $translateProvider
    //     .translations('en', {
    //
    //         // Define all menu elements
    //         "ADMINISTRATION": 'Administration',
    //         PARTICIPANTS: 'Clients',
    //         INITIATIVES : 'Reentry Initiatives',
    //         PROGRAMS : 'Reentry Programs',
    //         PROGRAMMING  : 'Programming',
    //         CASEMANAGEMENT : 'Case Management',
    //         REENTRY_ASSIGNMENTS : 'Reentry Assignments',
    //         ASSESSMENTS : 'Assessments',
    //         CRIMINAL_JUSTICE_INFO:'Criminal Justice Info',
    //         REPORTS:'Reports',
    //         DASHBOARD: 'Dashboard',
    //         GRAPHS: 'Graphs',
    //         MAILBOX: 'Mailbox',
    //         WIDGETS: 'Widgets',
    //         METRICS: 'Metrics',
    //         FORMS: 'Forms',
    //         APPVIEWS: 'App views',
    //         OTHERPAGES: 'Other pages',
    //         UIELEMENTS: 'UI elements',
    //         MISCELLANEOUS: 'Miscellaneous',
    //         GRIDOPTIONS: 'Grid options',
    //         TABLES: 'Tables',
    //         COMMERCE: 'E-commerce',
    //         GALLERY: 'Gallery',
    //         MENULEVELS: 'Menu levels',
    //         ANIMATIONS: 'Animations',
    //         LANDING: 'Landing page',
    //         LAYOUTS: 'Layouts',
    //
    //         // Define some custom text
    //         WELCOME: 'Welcome Case Manager',
    //         MESSAGEINFO: 'You have 42 reminders.',
    //         SEARCH: 'Search for something...',
    //         DEMO: 'Internationalization (sometimes shortened to \"I18N , meaning \"I - eighteen letters -N\") is the process of planning and implementing products and services so that they can easily be adapted to specific local languages and cultures, a process called localization . The internationalization process is sometimes called translation or localization enablement .',
    //
    //         // Define self assessment page elements
    //         ASSESSMENTHEAD: 'Reentry - Self Assessment',
    //         CHOOSELANG: 'Choose Language',
    //         Education: 'Education',
    //         LESSTHAN9THGRADE: 'Less than 9th grade',
    //         Yes: 'Yes'
    //     })
    //     .translations('es', {
    //
    //         // Define all menu elements
    //         DASHBOARD: 'Salpicadero',
    //         GRAPHS: 'Gráficos',
    //         MAILBOX: 'El correo',
    //         WIDGETS: 'Widgets',
    //         METRICS: 'Métrica',
    //         FORMS: 'Formas',
    //         APPVIEWS: 'Vistas app',
    //         OTHERPAGES: 'Otras páginas',
    //         UIELEMENTS: 'UI elements',
    //         MISCELLANEOUS: 'Misceláneo',
    //         GRIDOPTIONS: 'Cuadrícula',
    //         TABLES: 'Tablas',
    //         COMMERCE: 'E-comercio',
    //         GALLERY: 'Galería',
    //         MENULEVELS: 'Niveles de menú',
    //         ANIMATIONS: 'Animaciones',
    //         LANDING: 'Página de destino',
    //         LAYOUTS: 'Esquemas',
    //
    //         // Define some custom text
    //         WELCOME: 'Bienvenido Amelia',
    //         MESSAGEINFO: 'Usted tiene 42 mensajes y 6 notificaciones.',
    //         SEARCH: 'Busca algo ...',
    //         DEMO: 'Internacionalización (a veces abreviado como \"I18N, que significa\" I - dieciocho letras N \") es el proceso de planificación e implementación de productos y servicios de manera que se pueden adaptar fácilmente a las lenguas y culturas locales específicas, un proceso llamado localización El proceso de internacionalización. a veces se llama la traducción o la habilitación de localización.',
    //
    //         // Define self assessment page elements
    //         ASSESSMENTHEAD: 'Reentrada - Yo Evaluación',
    //         CHOOSELANG: 'Escoger Idioma',
    //         Education: 'Educación',
    //         LESSTHAN9THGRADE: 'Menos del noveno grado',
    //         Yes: 'si'
    //     })

    $translateProvider.useStaticFilesLoader({
        prefix: 'locale/locale-',
        suffix: '.json'
    })
    .preferredLanguage('en');
    // which logs warnings into the console for any missing translation ID
    // .useMissingTranslationHandlerLog();
}

angular
    .module('reentry')
    .config(config)
