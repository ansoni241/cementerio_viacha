<?php

use App\Http\Controllers\Admin\ContribuyenteController;
use App\Http\Controllers\Admin\DifuntoController;
use App\Http\Controllers\Admin\EspacioController;
// use App\Http\Controllers\Admin\FacturaTributariaController;
use App\Http\Controllers\Admin\FormularioInstitucionalController;
use App\Http\Controllers\Admin\OperacionController;
use App\Http\Controllers\Admin\PagoController;
use App\Http\Controllers\Admin\SectorController;
use App\Http\Controllers\Admin\TarifaController;
use App\Http\Controllers\Admin\TipoServicioController;
use App\Http\Controllers\Admin\VigenciaController;

use App\Http\Controllers\Admin\RoleController;
// use App\Http\Controllers\Admin\PermissionController;
use App\Http\Controllers\Admin\ReglaVigenciaController;
use App\Http\Controllers\Admin\ReporteController;
use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\DashboardController;
// use App\Http\Controllers\Public\ConsultaVencimientoController;
use Illuminate\Support\Facades\Route;


/*
|--------------------------------------------------------------------------
| Rutas públicas
|--------------------------------------------------------------------------
*/

Route::inertia('/', 'welcome')->name('home');

// Route::get('/consulta-vencimiento', [
//     ConsultaVencimientoController::class,
//     'index',
// ])->name('consulta-vencimiento.index');

// Route::post('/consulta-vencimiento', [
//     ConsultaVencimientoController::class,
//     'buscar',
// ])->middleware('throttle:10,1')
//     ->name('consulta-vencimiento.buscar');


/*
|--------------------------------------------------------------------------
| Rutas privadas
|--------------------------------------------------------------------------
*/

Route::middleware(['auth', 'verified'])->group(function () {

    /*
    |--------------------------------------------------------------------------
    | Panel principal
    |--------------------------------------------------------------------------
    */

    // Route::inertia('/dashboard', 'dashboard')
    //     ->name('dashboard');
    Route::get('/dashboard', [DashboardController::class, 'index'])
        ->middleware('can:dashboard.view')
        ->name('dashboard');


    /*
    |--------------------------------------------------------------------------
    | Operaciones
    |--------------------------------------------------------------------------
    */

    Route::get('/operaciones', [
        OperacionController::class,
        'index',
    ])
        ->middleware('can:operaciones.view')
        ->name('operaciones.index');

    Route::get('/operaciones/create', [
        OperacionController::class,
        'create',
    ])
        ->middleware('can:operaciones.create')
        ->name('operaciones.create');

    Route::post('/operaciones', [
        OperacionController::class,
        'store',
    ])
        ->middleware('can:operaciones.create')
        ->name('operaciones.store');

    Route::get('/operaciones/{operacion}', [
        OperacionController::class,
        'show',
    ])
        ->middleware('can:operaciones.view')
        ->name('operaciones.show');

    Route::post('/operaciones/{operacion}/confirmar', [
        OperacionController::class,
        'confirmar',
    ])
        ->middleware('can:operaciones.confirm')
        ->name('operaciones.confirmar');

    Route::post('/operaciones/{operacion}/anular', [
        OperacionController::class,
        'anular',
    ])
        ->middleware('can:operaciones.cancel')
        ->name('operaciones.anular');


    /*
    |--------------------------------------------------------------------------
    | Pagos
    |--------------------------------------------------------------------------
    */

    Route::get('/pagos', [PagoController::class, 'index'])
        ->middleware('can:pagos.view')
        ->name('pagos.index');

    Route::post('/operaciones/{operacion}/pagos', [
        PagoController::class,
        'store',
    ])
        ->middleware('can:pagos.create')
        ->name('operaciones.pagos.store');

    Route::post('/pagos/{pago}/anular', [
        PagoController::class,
        'anular',
    ])
        ->middleware('can:pagos.cancel')
        ->name('pagos.anular');

    Route::get('/pagos/{pago}/recibo', [
        PagoController::class,
        'recibo',
    ])
        ->middleware('can:pagos.receipt')
        ->name('pagos.recibo');


    /*
    |--------------------------------------------------------------------------
    | Vencimientos
    |--------------------------------------------------------------------------
    */

    Route::get('/vencimientos', [
        VigenciaController::class,
        'index',
    ])
        ->middleware('can:vencimientos.view')
        ->name('vencimientos.index');


    /*
    |--------------------------------------------------------------------------
    | Sectores y espacios
    |--------------------------------------------------------------------------
    */

    Route::get('/sectores', [SectorController::class, 'index'])
        ->middleware('can:sectores.view')
        ->name('sectores.index');

    Route::get('/sectores/create', [SectorController::class, 'create'])
        ->middleware('can:sectores.create')
        ->name('sectores.create');

    Route::post('/sectores', [SectorController::class, 'store'])
        ->middleware('can:sectores.create')
        ->name('sectores.store');

    Route::get('/sectores/{sector}/edit', [SectorController::class, 'edit'])
        ->middleware('can:sectores.edit')
        ->name('sectores.edit');

    Route::put('/sectores/{sector}', [SectorController::class, 'update'])
        ->middleware('can:sectores.edit')
        ->name('sectores.update');



    // ======================================================
    // ESPACIOS
    // ======================================================

    Route::get('/espacios', [EspacioController::class, 'index'])
        ->middleware('can:espacios.view')
        ->name('espacios.index');

    Route::get('/espacios/create', [EspacioController::class, 'create'])
        ->middleware('can:espacios.create')
        ->name('espacios.create');

    Route::post('/espacios', [EspacioController::class, 'store'])
        ->middleware('can:espacios.create')
        ->name('espacios.store');

    Route::get('/espacios/{espacio}/edit', [EspacioController::class, 'edit'])
        ->middleware('can:espacios.edit')
        ->name('espacios.edit');

    Route::match(['put', 'patch'], '/espacios/{espacio}', [
        EspacioController::class,
        'update',
    ])
        ->middleware('can:espacios.edit')
        ->name('espacios.update');

    /*
    |--------------------------------------------------------------------------
    | Formularios institucionales
    |--------------------------------------------------------------------------
    */

    Route::get('/formularios-institucionales', [
        FormularioInstitucionalController::class,
        'index',
    ])
        ->middleware('can:formularios-institucionales.view')
        ->name('formularios-institucionales.index');

    Route::post('/operaciones/{operacion}/formularios-institucionales', [
        FormularioInstitucionalController::class,
        'store',
    ])
        ->middleware('can:formularios-institucionales.create')
        ->name('operaciones.formularios-institucionales.store');

    Route::get('/formularios-institucionales/{formularioInstitucional}', [
        FormularioInstitucionalController::class,
        'show',
    ])
        ->middleware('can:formularios-institucionales.view')
        ->name('formularios-institucionales.show');

    /*
    |--------------------------------------------------------------------------
    | Facturas tributarias
    |--------------------------------------------------------------------------
    | Módulo conservado para una futura integración.
    | No forma parte del flujo operativo actual.
    */

    // Route::get('/facturas-tributarias', [
    //     FacturaTributariaController::class,
    //     'index',
    // ])->name('facturas-tributarias.index');

    // Route::get('/facturas-tributarias/create', [
    //     FacturaTributariaController::class,
    //     'create',
    // ])->name('facturas-tributarias.create');

    // Route::post('/facturas-tributarias', [
    //     FacturaTributariaController::class,
    //     'store',
    // ])->name('facturas-tributarias.store');

    // Route::get('/facturas-tributarias/{facturaTributaria}', [
    //     FacturaTributariaController::class,
    //     'show',
    // ])->name('facturas-tributarias.show');


    /*
    |--------------------------------------------------------------------------
    | Contribuyentes y difuntos
    |--------------------------------------------------------------------------
    */


    /*
    |--------------------------------------------------------------------------
    | Contribuyentes
    |--------------------------------------------------------------------------
    */

    Route::get('/contribuyentes', [
        ContribuyenteController::class,
        'index',
    ])->middleware('can:contribuyentes.view')
        ->name('contribuyentes.index');

    Route::get('/contribuyentes/create', [
        ContribuyenteController::class,
        'create',
    ])->middleware('can:contribuyentes.create')
        ->name('contribuyentes.create');

    Route::post('/contribuyentes', [
        ContribuyenteController::class,
        'store',
    ])->middleware('can:contribuyentes.create')
        ->name('contribuyentes.store');

    Route::get('/contribuyentes/{contribuyente}/edit', [
        ContribuyenteController::class,
        'edit',
    ])->middleware('can:contribuyentes.edit')
        ->name('contribuyentes.edit');

    Route::put('/contribuyentes/{contribuyente}', [
        ContribuyenteController::class,
        'update',
    ])->middleware('can:contribuyentes.edit')
        ->name('contribuyentes.update');


    // ======================================================
    // DIFUNTOS
    // ======================================================

    Route::get('/difuntos', [DifuntoController::class, 'index'])
        ->middleware('can:difuntos.view')
        ->name('difuntos.index');

    Route::get('/difuntos/create', [DifuntoController::class, 'create'])
        ->middleware('can:difuntos.create')
        ->name('difuntos.create');

    Route::post('/difuntos', [DifuntoController::class, 'store'])
        ->middleware('can:difuntos.create')
        ->name('difuntos.store');

    Route::get('/difuntos/{difunto}/edit', [DifuntoController::class, 'edit'])
        ->middleware('can:difuntos.edit')
        ->name('difuntos.edit');

    Route::match(['put', 'patch'], '/difuntos/{difunto}', [
        DifuntoController::class,
        'update',
    ])
        ->middleware('can:difuntos.edit')
        ->name('difuntos.update');


    /*
    |--------------------------------------------------------------------------
    | Tipos de servicios
    |--------------------------------------------------------------------------
    */

    Route::get('/tipo-servicios', [TipoServicioController::class, 'index'])
        ->middleware('can:tipo-servicios.view')
        ->name('tipo-servicios.index');

    Route::get('/tipo-servicios/create', [TipoServicioController::class, 'create'])
        ->middleware('can:tipo-servicios.create')
        ->name('tipo-servicios.create');

    Route::post('/tipo-servicios', [TipoServicioController::class, 'store'])
        ->middleware('can:tipo-servicios.create')
        ->name('tipo-servicios.store');

    Route::get('/tipo-servicios/{tipoServicio}/edit', [TipoServicioController::class, 'edit'])
        ->middleware('can:tipo-servicios.edit')
        ->name('tipo-servicios.edit');

    Route::put('/tipo-servicios/{tipoServicio}', [TipoServicioController::class, 'update'])
        ->middleware('can:tipo-servicios.edit')
        ->name('tipo-servicios.update');

    Route::delete('/tipo-servicios/{tipoServicio}', [TipoServicioController::class, 'destroy'])
        ->middleware('can:tipo-servicios.delete')
        ->name('tipo-servicios.destroy');


    /*
    |--------------------------------------------------------------------------
    | Tarifas
    |--------------------------------------------------------------------------
    */

    Route::get('/tarifas', [TarifaController::class, 'index'])
        ->middleware('can:tarifas.view')
        ->name('tarifas.index');

    Route::get('/tarifas/create', [TarifaController::class, 'create'])
        ->middleware('can:tarifas.create')
        ->name('tarifas.create');

    Route::post('/tarifas', [TarifaController::class, 'store'])
        ->middleware('can:tarifas.create')
        ->name('tarifas.store');

    Route::get('/tarifas/{tarifa}/edit', [TarifaController::class, 'edit'])
        ->middleware('can:tarifas.edit')
        ->name('tarifas.edit');

    Route::put('/tarifas/{tarifa}', [TarifaController::class, 'update'])
        ->middleware('can:tarifas.edit')
        ->name('tarifas.update');

    Route::delete('/tarifas/{tarifa}', [TarifaController::class, 'destroy'])
        ->middleware('can:tarifas.delete')
        ->name('tarifas.destroy');

    /*
    |--------------------------------------------------------------------------
    | Reglas de vigencia
    |--------------------------------------------------------------------------
    */

    Route::get('/reglas-vigencia', [
        ReglaVigenciaController::class,
        'index',
    ])->middleware('can:reglas-vigencia.view')
        ->name('reglas-vigencia.index');

    Route::get('/reglas-vigencia/create', [
        ReglaVigenciaController::class,
        'create',
    ])->middleware('can:reglas-vigencia.create')
        ->name('reglas-vigencia.create');

    Route::post('/reglas-vigencia', [
        ReglaVigenciaController::class,
        'store',
    ])->middleware('can:reglas-vigencia.create')
        ->name('reglas-vigencia.store');

    Route::get('/reglas-vigencia/{reglaVigencia}/edit', [
        ReglaVigenciaController::class,
        'edit',
    ])->middleware('can:reglas-vigencia.edit')
        ->name('reglas-vigencia.edit');

    Route::put('/reglas-vigencia/{reglaVigencia}', [
        ReglaVigenciaController::class,
        'update',
    ])->middleware('can:reglas-vigencia.edit')
        ->name('reglas-vigencia.update');

    Route::patch('/reglas-vigencia/{reglaVigencia}/estado', [
        ReglaVigenciaController::class,
        'cambiarEstado',
    ])->middleware('can:reglas-vigencia.status')
        ->name('reglas-vigencia.estado');

    /*
    |--------------------------------------------------------------------------
    | Reportes
    |--------------------------------------------------------------------------
    */

    Route::get('/reportes', [
        ReporteController::class,
        'index',
    ])
        ->middleware('can:reportes.view')
        ->name('reportes.index');

    Route::get('/reportes/excel', [
        ReporteController::class,
        'excel',
    ])
        ->middleware('can:reportes.view')
        ->name('reportes.excel');

    Route::get('/reportes/pdf', [
        ReporteController::class,
        'pdf',
    ])
        ->middleware('can:reportes.view')
        ->name('reportes.pdf');



    // Administración de usuarios.
    Route::prefix('usuarios')
        ->name('usuarios.')
        ->middleware('auth')
        ->group(function () {
            Route::get('/', [UserController::class, 'index'])
                ->middleware('can:usuarios.view')
                ->name('index');

            Route::get('/create', [UserController::class, 'create'])
                ->middleware('can:usuarios.create')
                ->name('create');

            Route::post('/', [UserController::class, 'store'])
                ->middleware('can:usuarios.create')
                ->name('store');

            Route::get('/{usuario}/edit', [UserController::class, 'edit'])
                ->middleware('can:usuarios.edit')
                ->name('edit');

            Route::put('/{usuario}', [UserController::class, 'update'])
                ->middleware('can:usuarios.edit')
                ->name('update');

            Route::patch('/{usuario}/estado', [UserController::class, 'cambiarEstado'])
                ->middleware('can:usuarios.status')
                ->name('estado');

            Route::delete('/{usuario}', [UserController::class, 'destroy'])
                ->middleware('can:usuarios.delete')
                ->name('destroy');
        });

    /*
    |--------------------------------------------------------------------------
    | Roles y permisos
    |--------------------------------------------------------------------------
    */

    Route::get('/roles', [
        RoleController::class,
        'index',
    ])->middleware('can:roles.view')
        ->name('roles.index');

    Route::get('/roles/create', [
        RoleController::class,
        'create',
    ])->middleware('can:roles.create')
        ->name('roles.create');

    Route::post('/roles', [
        RoleController::class,
        'store',
    ])->middleware('can:roles.create')
        ->name('roles.store');

    Route::get('/roles/{role}/edit', [
        RoleController::class,
        'edit',
    ])->middleware('can:roles.edit')
        ->name('roles.edit');

    Route::put('/roles/{role}', [
        RoleController::class,
        'update',
    ])->middleware('can:roles.edit')
        ->name('roles.update');

    Route::delete('/roles/{role}', [
        RoleController::class,
        'destroy',
    ])->middleware('can:roles.delete')
        ->name('roles.destroy');

    // Route::resource('roles', RoleController::class)
    //     ->except(['show']);

    // Route::get('/permissions', [
    //     PermissionController::class,
    //     'index',
    // ])->middleware('can:permissions.view')
    //     ->name('permissions.index');
});

require __DIR__ . '/settings.php';
