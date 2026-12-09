const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { randomUUID } = require('crypto');


// ======================================================
// DIRECTORIO DE ALMACENAMIENTO
// ACTIVIDAD 3.6.3
// ======================================================

const directorioImagenes =
  path.join(
    __dirname,
    '../../uploads/perfiles'
  );


if (
  !fs.existsSync(
    directorioImagenes
  )
) {

  fs.mkdirSync(
    directorioImagenes,
    {
      recursive: true
    }
  );

}


// ======================================================
// TIPOS Y EXTENSIONES PERMITIDAS
// ======================================================

const tiposPermitidos =
  [
    'image/jpeg',
    'image/png'
  ];


const extensionesPermitidas =
  [
    '.jpg',
    '.jpeg',
    '.png'
  ];


// ======================================================
// DETECTAR TIPO REAL POR FIRMA
// ======================================================

const detectarTipoReal =
  (buffer) => {

    if (
      !buffer ||
      buffer.length < 3
    ) {

      return null;

    }


    // JPEG
    if (
      buffer[0] === 0xFF &&
      buffer[1] === 0xD8 &&
      buffer[2] === 0xFF
    ) {

      return {

        mimetype:
          'image/jpeg',

        extensiones:
          [
            '.jpg',
            '.jpeg'
          ]

      };

    }


    // PNG
    if (
      buffer.length >= 8 &&
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4E &&
      buffer[3] === 0x47 &&
      buffer[4] === 0x0D &&
      buffer[5] === 0x0A &&
      buffer[6] === 0x1A &&
      buffer[7] === 0x0A
    ) {

      return {

        mimetype:
          'image/png',

        extensiones:
          [
            '.png'
          ]

      };

    }


    return null;

  };


// ======================================================
// VALIDACIÓN MIME + EXTENSIÓN
// ======================================================

const fileFilter =
  (
    req,
    file,
    cb
  ) => {

    const extension =
      path
        .extname(
          file.originalname
        )
        .toLowerCase();


    const tipoValido =
      tiposPermitidos.includes(
        file.mimetype
      );


    const extensionValida =
      extensionesPermitidas.includes(
        extension
      );


    if (
      !tipoValido ||
      !extensionValida
    ) {

      const error =
        new Error(
          'La imagen debe ser JPG o PNG'
        );


      error.status =
        400;


      return cb(
        error,
        false
      );

    }


    cb(
      null,
      true
    );

  };


// ======================================================
// ALMACENAMIENTO
// ======================================================

const storage = {

  _handleFile(
    req,
    file,
    cb
  ) {

    const extension =
      path
        .extname(
          file.originalname
        )
        .toLowerCase();


    const nombreArchivo = req.imagenInstitucional === true
      ? `institucional-${randomUUID()}${extension}`
      : `perfil-${Date.now()}-${Math.round(
        Math.random() * 1e9
      )}${extension}`;


    const rutaArchivo =
      path.join(
        directorioImagenes,
        nombreArchivo
      );


    const salida =
      fs.createWriteStream(
        rutaArchivo
      );


    let cabecera =
      Buffer.alloc(0);


    let finalizado =
      false;


    const finalizarConError =
      (
        error
      ) => {

        if (finalizado) {
          return;
        }


        finalizado =
          true;


        fs.unlink(
          rutaArchivo,
          () => {

            cb(
              error
            );

          }
        );

      };


    file.stream.on(
      'data',
      (chunk) => {

        if (
          cabecera.length >= 8
        ) {

          return;

        }


        const faltantes =
          8 -
          cabecera.length;


        cabecera =
          Buffer.concat([
            cabecera,
            chunk.subarray(
              0,
              faltantes
            )
          ]);

      }
    );


    file.stream.on(
      'error',
      (error) => {

        finalizarConError(
          error
        );

      }
    );


    salida.on(
      'error',
      (error) => {

        finalizarConError(
          error
        );

      }
    );


    salida.on(
      'finish',
      () => {

        if (finalizado) {
          return;
        }


        const tipoReal =
          detectarTipoReal(
            cabecera
          );


        const contenidoValido =
          tipoReal &&
          tipoReal.mimetype ===
            file.mimetype &&
          tipoReal.extensiones
            .includes(
              extension
            );


        if (
          !contenidoValido
        ) {

          const error =
            new Error(
              'El contenido del archivo no corresponde a una imagen JPG o PNG válida'
            );


          error.status =
            400;


          return finalizarConError(
            error
          );

        }


        finalizado =
          true;


        cb(
          null,
          {

            destination:
              directorioImagenes,

            filename:
              nombreArchivo,

            path:
              rutaArchivo,

            size:
              salida.bytesWritten

          }
        );

      }
    );


    file.stream.pipe(
      salida
    );

  },


  _removeFile(
    req,
    file,
    cb
  ) {

    const rutaArchivo =
      file.path;


    delete file.destination;
    delete file.filename;
    delete file.path;


    if (!rutaArchivo) {

      return cb(
        null
      );

    }


    fs.unlink(
      rutaArchivo,
      (error) => {

        if (
          error &&
          error.code !== 'ENOENT'
        ) {

          return cb(
            error
          );

        }


        cb(null);

      }
    );

  }

};


// ======================================================
// CONFIGURACIÓN MULTER
// ======================================================

const uploadPerfilImagen =
  multer({

    storage,

    limits: {

      fileSize:
        5 * 1024 * 1024

    },

    fileFilter

  });


module.exports =
  uploadPerfilImagen;