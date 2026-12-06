import { TabMotionContext } from '../motion/TabMotionContext';
import useDeferredSkeleton from '../../hooks/useDeferredSkeleton';
import React, {

  useEffect,

  useRef,

} from 'react';

import {

  Animated,

  View,

  StyleSheet,

  useWindowDimensions,

} from 'react-native';

import useReducedMotion
  from '../../hooks/useReducedMotion';

import {

  colors,

  spacing,

  radius,

  dimensions,

  animationDuration,

  animationEasing,

} from '../../theme';

// =====================================================
// BLOQUE SKELETON
// =====================================================

export function SkeletonBlock({

  width = '100%',

  height = 16,

  borderRadius = radius.sm,

  style,

}) {

  return (

    <View

      style={[

        {

          width,

          height,

          borderRadius,

          backgroundColor:
            colors.skeleton,

        },

        style,

      ]}

    />

  );

}

// =====================================================
// TARJETA DE OPORTUNIDAD
// =====================================================

function OpportunitySkeleton() {

  return (

    <View style={styles.opportunityCard}>

      <View style={styles.imagePlaceholder} />

      <View style={styles.cardContent}>

        <SkeletonBlock

          width="45%"

          height={11}

        />

        <SkeletonBlock

          width="92%"

          height={15}

        />

        <SkeletonBlock

          width="76%"

          height={15}

        />

        <SkeletonBlock

          width="65%"

          height={12}

        />

        <View style={styles.cardFooter}>

          <SkeletonBlock

            width="42%"

            height={11}

          />

          <SkeletonBlock

            width="35%"

            height={11}

          />

        </View>

      </View>

    </View>

  );

}

// =====================================================
// FILA HORIZONTAL
// =====================================================

function ListSkeleton() {

  return (

    <View style={styles.listItem}>

      <SkeletonBlock

        width={64}

        height={64}

        borderRadius={radius.md}

      />

      <View style={styles.listContent}>

        <SkeletonBlock

          width="85%"

          height={15}

        />

        <SkeletonBlock

          width="65%"

          height={12}

        />

        <SkeletonBlock

          width="45%"

          height={11}

        />

      </View>

    </View>

  );

}

// =====================================================
// CATEGORÍAS
// =====================================================

function CategorySkeleton() {

  return (

    <View style={styles.category}>

      <SkeletonBlock

        width={62}

        height={62}

        borderRadius={radius.xl}

      />

      <SkeletonBlock

        width={56}

        height={12}

      />

    </View>

  );

}

// ======================================================
// SKELETON DEL DETALLE DE OPORTUNIDAD
// ======================================================

function OpportunityDetailSkeleton() {

  return (

    <View style={styles.detailContainer}>

      {/* PESTAÑAS */}

      <View style={styles.detailTabs}>

        {[0, 1, 2].map(index => (

          <SkeletonBlock

            key={index}

            height={60}

            borderRadius={radius.md}

            style={styles.detailTab}

          />

        ))}

      </View>


      {/* CATEGORÍA */}

      <SkeletonBlock

        height={64}

        borderRadius={radius.lg}

      />


      {/* INFORMACIÓN PRINCIPAL */}

      <View style={styles.detailInformation}>

        <SkeletonBlock
          width="35%"
          height={24}
        />

        <SkeletonBlock
          width="92%"
          height={26}
        />

        <SkeletonBlock
          width="65%"
          height={18}
        />

      </View>


      {/* RESUMEN */}

      <View style={styles.detailCard}>

        <SkeletonBlock
          width="75%"
          height={18}
        />

        <SkeletonBlock
          width="65%"
          height={18}
        />

        <SkeletonBlock
          width="55%"
          height={18}
        />

      </View>


      {/* DESCRIPCIÓN */}

      <View style={styles.detailCard}>

        <SkeletonBlock
          width="70%"
          height={24}
        />

        <SkeletonBlock
          width="35%"
          height={16}
        />

        <SkeletonBlock
          width="100%"
          height={14}
        />

        <SkeletonBlock
          width="92%"
          height={14}
        />

        <SkeletonBlock
          width="65%"
          height={14}
        />

      </View>

    </View>

  );

}

// ======================================================
// SKELETON DEL RESUMEN DE INSCRIPCIONES
// MEJORAS UI/UX - ACTIVIDAD 1.12
// ======================================================

function EnrollmentSummarySkeleton() {

  const { width, fontScale } =
    useWindowDimensions();

  const [anchoContenedor, setAnchoContenedor] =
    React.useState(null);


  const anchoDisponible =

    anchoContenedor ??

    Math.max(
      0,
      Math.min(
        width - 40,
        dimensions.contentMaxWidth
      )
    );


  const distribucionVertical =

    fontScale > 1.2 ||

    anchoDisponible < 310;


  return (

    <View

      onLayout={evento => {

        setAnchoContenedor(
          evento.nativeEvent.layout.width
        );

      }}

      style={[

        styles.enrollmentSummary,

        distribucionVertical &&
          styles.enrollmentSummaryVertical,

      ]}

    >

      {[0, 1, 2].map(index => (

        <View

          key={index}

          style={[

            styles.enrollmentMetric,

            distribucionVertical &&
              styles.enrollmentMetricHorizontal,

          ]}

        >

          {/* ICONO */}

          <SkeletonBlock

            width={42}

            height={42}

            borderRadius={radius.md}

          />


          {/* CONTENIDO */}

          <View

            style={[

              styles.enrollmentMetricContent,

              distribucionVertical &&
                styles.enrollmentMetricContentHorizontal,

            ]}

          >

            <SkeletonBlock

              width={30}

              height={35}

            />

            <SkeletonBlock

              width="80%"

              height={17}

            />

          </View>

        </View>

      ))}

    </View>

  );

}

// ======================================================
// SKELETON DE TARJETA DE INSCRIPCIÓN
// ======================================================

function EnrollmentCardSkeleton() {

  return (

    <View style={styles.enrollmentCard}>

      {/* ESTADO DE LA INSCRIPCIÓN */}

      <SkeletonBlock

        height={34}

        borderRadius={radius.full}

      />


      {/* INFORMACIÓN PRINCIPAL */}

      <View style={styles.enrollmentCardBody}>

        {/* TÍTULO */}

        <View style={styles.enrollmentTitle}>

          <SkeletonBlock

            width="95%"

            height={18}

          />

          <SkeletonBlock

            width="75%"

            height={18}

          />

        </View>


        {/* ORGANIZACIÓN */}

        <View style={styles.enrollmentMetadataRow}>

          <SkeletonBlock

            width={16}

            height={16}

          />

          <SkeletonBlock

            width="72%"

            height={14}

          />

        </View>


        {/* FECHA */}

        <View style={styles.enrollmentMetadataRow}>

          <SkeletonBlock

            width={16}

            height={16}

          />

          <SkeletonBlock

            width="60%"

            height={14}

          />

        </View>

      </View>


      {/* ACCIONES */}

      <View style={styles.enrollmentCardActions}>

        <SkeletonBlock

          height={48}

          borderRadius={radius.button}

        />

        <SkeletonBlock

          height={48}

          borderRadius={radius.button}

        />

      </View>

    </View>

  );

}

// ======================================================
// GRILLA ADAPTABLE DE SKELETONS DE INSCRIPCIONES
// ======================================================

function EnrollmentGridSkeleton({

  count = 4,

}) {

  const { width, fontScale } =
    useWindowDimensions();


  const [anchoContenedor, setAnchoContenedor] =
    React.useState(null);


  const anchoDisponible =

    anchoContenedor ??

    Math.max(

      0,

      Math.min(

        width - 40,

        dimensions.contentMaxWidth

      )

    );


  // Mismo criterio que EnrollmentGrid.

  const cantidadColumnas =

    anchoDisponible >= 150 * 2 + spacing.sm &&

    fontScale <= 1.2

      ? 2

      : 1;


  const items = Array.from(

    { length: count },

    (_, index) => index

  );


  const filas = [];


  for (

    let i = 0;

    i < items.length;

    i += cantidadColumnas

  ) {

    filas.push(

      items.slice(i, i + cantidadColumnas)

    );

  }


  return (

    <View

      onLayout={evento => {

        setAnchoContenedor(

          evento.nativeEvent.layout.width

        );

      }}

      style={styles.enrollmentGrid}

    >

      {filas.map(fila => (

        <View

          key={fila[0]}

          style={styles.enrollmentGridRow}

        >

          {fila.map(index => (

            <View

              key={index}

              style={styles.enrollmentGridCell}

            >

              <EnrollmentCardSkeleton />

            </View>

          ))}


          {cantidadColumnas === 2 &&

            fila.length === 1 && (

              <View

                style={styles.enrollmentGridCell}

              />

            )}

        </View>

      ))}

    </View>

  );

}

// ======================================================
// SKELETON DE TARJETA INSTITUCIONAL
// MEJORAS UI/UX - ACTIVIDAD 2.1
// ======================================================

function OrganizationCardSkeleton({

  compacta = true,

}) {

  const avatarSize =
    compacta ? 64 : 76;

  return (

    <View style={styles.organizationCard}>

      {/* PORTADA */}

      <SkeletonBlock

        height={compacta ? 88 : 132}

        borderRadius={0}

        style={styles.organizationCover}

      />


      {/* LOGO SUPERPUESTO */}

      <View

        style={[

          styles.organizationAvatar,

          {

            width: avatarSize,

            height: avatarSize,

            marginTop: -(avatarSize / 2),

            marginLeft:
              compacta
                ? spacing.sm
                : spacing.md,

          },

        ]}

      >

        <SkeletonBlock

          height="100%"

          borderRadius={radius.md}

        />

      </View>


      {/* INFORMACIÓN INSTITUCIONAL */}

      <View style={styles.organizationBody}>

        {/* Nombre */}

        <SkeletonBlock
          width="92%"
          height={18}
        />

        <SkeletonBlock
          width="65%"
          height={16}
        />


        {/* Ubicación */}

        <View style={styles.organizationInfoRow}>

          <SkeletonBlock
            width={16}
            height={16}
          />

          <SkeletonBlock
            width="62%"
            height={13}
          />

        </View>


        {/* Categoría */}

        <SkeletonBlock

          width="85%"

          height={24}

          borderRadius={radius.sm}

        />


        {/* Categorías adicionales */}

        <SkeletonBlock
          width="55%"
          height={12}
        />


        {/* Perfil web */}

        <View style={styles.organizationInfoRow}>

          <SkeletonBlock
            width={16}
            height={16}
          />

          <SkeletonBlock
            width="70%"
            height={13}
          />

        </View>


        {/* Acción inferior */}

        <View style={styles.organizationFooter}>

          <SkeletonBlock
            width="70%"
            height={14}
          />

          <SkeletonBlock
            width={18}
            height={18}
          />

        </View>

      </View>

    </View>

  );

}


// ======================================================
// GRILLA ADAPTABLE DE SKELETONS INSTITUCIONALES
// ======================================================

function OrganizationGridSkeleton({

  count = 4,

}) {

  const {

    width,

    fontScale,

  } = useWindowDimensions();


  const [

    anchoContenedor,

    setAnchoContenedor,

  ] = React.useState(null);


  const anchoDisponible =

    anchoContenedor ??

    Math.max(

      0,

      Math.min(

        width -
          dimensions.screenPadding * 2,

        dimensions.contentMaxWidth

      )

    );


  const cantidadColumnas =

    count > 1 &&

    anchoDisponible >=
      150 * 2 + spacing.sm &&

    fontScale <= 1.2

      ? 2

      : 1;


  const items = Array.from(

    { length: count },

    (_, index) => index

  );


  const filas = [];

  for (

    let i = 0;

    i < items.length;

    i += cantidadColumnas

  ) {

    filas.push(

      items.slice(
        i,
        i + cantidadColumnas
      )

    );

  }


  return (

    <View

      onLayout={event => {

        const nuevoAncho = Math.floor(

          event.nativeEvent.layout.width

        );

        if (nuevoAncho > 0) {

          setAnchoContenedor(actual =>

            actual === nuevoAncho
              ? actual
              : nuevoAncho

          );

        }

      }}

      style={styles.organizationGrid}

    >

      {filas.map(fila => (

        <View

          key={fila[0]}

          style={styles.organizationGridRow}

        >

          {fila.map(index => (

            <View

              key={index}

              style={styles.organizationGridCell}

            >

              <OrganizationCardSkeleton

                compacta={
                  cantidadColumnas === 2
                }

              />

            </View>

          ))}


          {cantidadColumnas === 2 &&

            fila.length === 1 && (

              <View

                style={
                  styles.organizationGridCell
                }

                accessible={false}

              />

            )}

        </View>

      ))}

    </View>

  );

}

// ======================================================
// ENCABEZADO DE SECCIÓN INSTITUCIONAL
// MEJORAS UI/UX - ACTIVIDAD 2.2
// ======================================================

function OrganizationSectionHeaderSkeleton({

  titleWidth = '80%',

  subtitleWidth = '92%',

}) {

  return (

    <View style={styles.organizationSkeletonSectionHeader}>

      <SkeletonBlock

        width={48}

        height={48}

        borderRadius={radius.md}

      />

      <View style={styles.organizationSkeletonSectionHeading}>

        <SkeletonBlock

          width={titleWidth}

          height={20}

        />

        <SkeletonBlock

          width={subtitleWidth}

          height={14}

        />

      </View>

    </View>

  );

}

// ======================================================
// SKELETON DE FICHA INSTITUCIONAL
// MEJORAS UI/UX - ACTIVIDAD 2.2
// ======================================================

function OrganizationDetailSkeleton() {

  return (

    <View style={styles.organizationDetailSkeleton}>

      {/* ===============================================
          IDENTIDAD INSTITUCIONAL
      =============================================== */}

      <View style={styles.organizationDetailIdentity}>

        {/* PORTADA */}

        <SkeletonBlock

          height={180}

          borderRadius={0}

        />


        {/* LOGO SUPERPUESTO */}

        <View style={styles.organizationDetailAvatar}>

          <SkeletonBlock

            height="100%"

            borderRadius={radius.lg}

          />

        </View>


        {/* IDENTIFICACIÓN INSTITUCIONAL */}

        <View style={styles.organizationDetailBody}>

          {/* NOMBRE Y VERIFICACIÓN */}

          <View style={styles.organizationSkeletonNameRow}>

            <SkeletonBlock

              width="72%"

              height={31}

            />

            <SkeletonBlock

              width={23}

              height={23}

              borderRadius={radius.full}

            />

          </View>


          {/* UBICACIÓN RESUMIDA */}

          <View style={styles.organizationSkeletonLocationRow}>

            <SkeletonBlock

              width={18}

              height={18}

              borderRadius={radius.xs}

            />

            <SkeletonBlock

              width="42%"

              height={17}

            />

          </View>

        </View>

      </View>


      {/* ===============================================
          PESTAÑAS INSTITUCIONALES
      =============================================== */}

      <View style={styles.organizationSkeletonTabs}>

        {[0, 1, 2].map(index => (

          <View

            key={index}

            style={styles.organizationSkeletonTab}

          >

            <SkeletonBlock

              width={30}

              height={30}

              borderRadius={radius.sm}

            />

            <SkeletonBlock

              width="78%"

              height={13}

            />

          </View>

        ))}

      </View>


      {/* ===============================================
          DESCRIPCIÓN INSTITUCIONAL
      =============================================== */}

      <View style={styles.organizationSkeletonInformation}>

        <OrganizationSectionHeaderSkeleton

          titleWidth="82%"

          subtitleWidth="94%"

        />


        <View style={styles.organizationSkeletonDescription}>

          {[

            '100%',

            '94%',

            '98%',

            '86%',

            '62%',

          ].map((width, index) => (

            <SkeletonBlock

              key={index}

              width={width}

              height={15}

            />

          ))}

        </View>

      </View>


      {/* ===============================================
          REPUTACIÓN INSTITUCIONAL
      =============================================== */}

      <View style={styles.organizationSkeletonSection}>

        <OrganizationSectionHeaderSkeleton

          titleWidth="84%"

          subtitleWidth="94%"

        />


        <View style={styles.organizationSkeletonReputation}>

          <View style={styles.organizationSkeletonRatingRow}>

            {/* PUNTUACIÓN */}

            <View style={styles.organizationSkeletonScore}>

              <SkeletonBlock

                width={62}

                height={48}

              />

              <SkeletonBlock

                width={36}

                height={18}

              />

            </View>


            {/* ESTRELLAS Y VALORACIONES */}

            <View style={styles.organizationSkeletonRatingContent}>

              <View style={styles.organizationSkeletonStars}>

                {[0, 1, 2, 3, 4].map(index => (

                  <SkeletonBlock

                    key={index}

                    width={19}

                    height={19}

                    borderRadius={radius.xs}

                  />

                ))}

              </View>

              <SkeletonBlock

                width="78%"

                height={17}

              />

            </View>

          </View>


          {/* INFORMACIÓN COMPLEMENTARIA */}

          <View style={styles.organizationSkeletonRatingNotice}>

            <SkeletonBlock

              width="95%"

              height={13}

            />

            <SkeletonBlock

              width="82%"

              height={13}

            />

            <SkeletonBlock

              width="55%"

              height={13}

            />

          </View>

        </View>

      </View>

    </View>

  );

}

// ======================================================
// SKELETON REUTILIZABLE DE PERFIL
// MEJORAS UI/UX - ACTIVIDADES 2.8 Y 2.9
// ======================================================

function ProfileRowSkeleton({

  showDescription = true,

  divider = true,

  action = false,

}) {

  return (

    <View

      style={[

        styles.profileSkeletonRow,

        divider &&
          styles.profileSkeletonDivider,

      ]}

    >

      <SkeletonBlock

        width={42}

        height={42}

        borderRadius={radius.md}

      />


      <View style={styles.profileSkeletonRowContent}>

        <SkeletonBlock

          width="45%"

          height={12}

        />

        {showDescription && (

          <SkeletonBlock

            width="80%"

            height={15}

          />

        )}

      </View>


      {action && (

        <SkeletonBlock

          width={12}

          height={16}

          borderRadius={radius.sm}

        />

      )}

    </View>

  );

}


function ProfileSkeleton() {

  return (

    <View style={styles.profileSkeleton}>

      {/* IDENTIDAD */}

      <View style={styles.profileSkeletonIdentity}>

        <View style={styles.profileSkeletonCover} />

        <View style={styles.profileSkeletonAvatarFrame}>

          <SkeletonBlock

            width={76}

            height={76}

            borderRadius={radius.full}

          />

        </View>


        <SkeletonBlock

          width="58%"

          height={24}

        />


        <SkeletonBlock

          width={104}

          height={27}

          borderRadius={radius.full}

        />


        <SkeletonBlock

          width="74%"

          height={48}

          borderRadius={radius.lg}

          style={styles.profileSkeletonEditButton}

        />

      </View>


      {/* INFORMACIÓN PERSONAL */}

      <View style={styles.profileSkeletonSection}>

        <SkeletonBlock

          width="48%"

          height={12}

        />


        <ProfileRowSkeleton />

        <ProfileRowSkeleton divider={false} />

      </View>


      {/* EXPERIENCIA */}

      <View style={styles.profileSkeletonSection}>

        <SkeletonBlock

          width="35%"

          height={12}

        />


        <ProfileRowSkeleton action />

        <ProfileRowSkeleton

          action

          divider={false}

        />

      </View>


      {/* CUENTA */}

      <View style={styles.profileSkeletonSection}>

        <SkeletonBlock

          width="22%"

          height={12}

        />


        <ProfileRowSkeleton

          showDescription={false}

          divider={false}

        />

      </View>

    </View>

  );

}
// ======================================================
// SKELETON REUTILIZABLE DE REPUTACIÓN
// ======================================================

function ReputationSkeleton() {

  return (

    <View style={styles.reputationSkeleton}>

      {/* RESUMEN GENERAL */}

      <View style={styles.reputationSummarySkeleton}>

        <SkeletonBlock

          width="55%"

          height={14}

        />


        <SkeletonBlock

          width={100}

          height={44}

        />


        <View style={styles.reputationStarsSkeleton}>

          {[1, 2, 3, 4, 5].map(numero => (

            <SkeletonBlock

              key={numero}

              width={24}

              height={24}

              borderRadius={radius.sm}

            />

          ))}

        </View>


        <SkeletonBlock

          width="65%"

          height={14}

        />

      </View>


      {/* TÍTULO DEL HISTORIAL */}

      <SkeletonBlock

        width="45%"

        height={13}

      />


      {/* TARJETAS DE VALORACIONES */}

      {[1, 2].map(numero => (

        <View

          key={numero}

          style={styles.reputationReviewSkeleton}

        >

          <View style={styles.reputationReviewHeader}>

            <SkeletonBlock

              width={46}

              height={46}

              borderRadius={radius.full}

            />


            <View style={styles.reputationReviewContent}>

              <SkeletonBlock

                width="75%"

                height={15}

              />

              <SkeletonBlock

                width="55%"

                height={12}

              />

            </View>

          </View>


          <SkeletonBlock

            width="45%"

            height={20}

          />


          <SkeletonBlock

            width="90%"

            height={14}

          />


          <SkeletonBlock

            width="100%"

            height={54}

            borderRadius={radius.md}

          />

        </View>

      ))}

    </View>

  );

}
// ======================================================
// SKELETON DEL DETALLE ADMINISTRATIVO
// MEJORAS UI/UX - ACTIVIDAD 4.4
// ======================================================

function AdminDetailFieldSkeleton({

  labelWidth = '35%',

  valueWidth = '75%',

}) {

  return (

    <View style={styles.adminDetailSkeletonField}>

      <SkeletonBlock
        width={labelWidth}
        height={12}
      />

      <SkeletonBlock
        width={valueWidth}
        height={17}
      />

    </View>

  );

}


function AdminOrganizationDetailSkeleton() {

  return (

    <View style={styles.adminDetailSkeletonContainer}>

      {/* INFORMACIÓN INSTITUCIONAL */}

      <View style={styles.adminDetailSkeletonSection}>

        <SkeletonBlock
          width="72%"
          height={20}
          style={styles.adminDetailSkeletonTitle}
        />

        {/* Razón social */}

        <AdminDetailFieldSkeleton
          labelWidth="30%"
          valueWidth="76%"
        />

        {/* CUIT */}

        <AdminDetailFieldSkeleton
          labelWidth="15%"
          valueWidth="46%"
        />

        {/* Tipos de actividad */}

        <AdminDetailFieldSkeleton
          labelWidth="43%"
          valueWidth="68%"
        />

        {/* Descripción institucional */}

        <View style={styles.adminDetailSkeletonField}>

          <SkeletonBlock
            width="58%"
            height={12}
          />

          <SkeletonBlock
            width="100%"
            height={16}
          />

          <SkeletonBlock
            width="93%"
            height={16}
          />

          <SkeletonBlock
            width="65%"
            height={16}
          />

        </View>

      </View>


      {/* INFORMACIÓN DE CONTACTO */}

      <View style={styles.adminDetailSkeletonSection}>

        <SkeletonBlock
          width="64%"
          height={20}
          style={styles.adminDetailSkeletonTitle}
        />

        {/* Correo electrónico */}

        <AdminDetailFieldSkeleton
          labelWidth="47%"
          valueWidth="84%"
        />

        {/* Dirección */}

        <AdminDetailFieldSkeleton
          labelWidth="27%"
          valueWidth="72%"
        />

        {/* Localidad */}

        <AdminDetailFieldSkeleton
          labelWidth="26%"
          valueWidth="43%"
        />

        {/* Provincia */}

        <AdminDetailFieldSkeleton
          labelWidth="25%"
          valueWidth="45%"
        />

      </View>


      {/* INFORMACIÓN DE REGISTRO */}

      <View style={styles.adminDetailSkeletonSection}>

        <SkeletonBlock
          width="66%"
          height={20}
          style={styles.adminDetailSkeletonTitle}
        />

        <AdminDetailFieldSkeleton
          labelWidth="40%"
          valueWidth="34%"
        />

        <AdminDetailFieldSkeleton
          labelWidth="76%"
          valueWidth="34%"
        />

      </View>


      {/* ESTADOS ADMINISTRATIVOS */}

      <View style={styles.adminDetailSkeletonSection}>

        <SkeletonBlock
          width="65%"
          height={20}
          style={styles.adminDetailSkeletonTitle}
        />

        {[0, 1, 2].map(index => (

          <View

            key={index}

            style={styles.adminDetailSkeletonStatusRow}

          >

            <SkeletonBlock
              width="35%"
              height={15}
            />

            <View style={styles.adminDetailSkeletonStatusValue}>

              <SkeletonBlock
                width={17}
                height={17}
                borderRadius={radius.full}
              />

              <SkeletonBlock
                height={15}
                style={{ flex: 1, width: undefined }}
              />

            </View>

          </View>

        ))}

      </View>

    </View>

  );

}
// =====================================================
// COMPONENTE PRINCIPAL
// =====================================================

export default function SkeletonLoader({

  variant = 'grid',

  count = 4,

  loadingLabel = 'Cargando contenido...',

  style,
  delayMs,

}) {

  const reduceMotion = useReducedMotion();
  const { main } = React.useContext(TabMotionContext);
  const visible = useDeferredSkeleton(delayMs ?? (main ? 180 : 0));

  const opacity = useRef(

    new Animated.Value(1)

  ).current;

  const safeCount = Math.min(

    12,

    Math.max(

      1,

      Math.floor(Number(count) || 1)

    )

  );

  useEffect(() => {

    opacity.stopAnimation();
    if (!visible) return;

    opacity.setValue(1);

    if (reduceMotion) {

      return;

    }

    const animation = Animated.loop(

      Animated.sequence([

        Animated.timing(opacity, {

          toValue: 0.48,

          duration:
            animationDuration.skeleton / 2,

          easing:
            animationEasing.smooth,

          useNativeDriver: true,

          isInteraction: false,

        }),

        Animated.timing(opacity, {

          toValue: 1,

          duration:
            animationDuration.skeleton / 2,

          easing:
            animationEasing.smooth,

          useNativeDriver: true,

          isInteraction: false,

        }),

      ])

    );

    animation.start();

    return () => {

      animation.stop();

      opacity.stopAnimation();

    };

  }, [reduceMotion, opacity, visible]);

  const items = Array.from({

    length: safeCount,

  });

  const renderContent = () => {

    switch (variant) {
      case 'adminOrganizationDetail':

  return <AdminOrganizationDetailSkeleton />;

      case 'reputation':

  return <ReputationSkeleton />;

      case 'profile':

  return <ProfileSkeleton />;

      case 'organizationDetail':

  return <OrganizationDetailSkeleton />;

      case 'organizationGrid':

  return (

    <OrganizationGridSkeleton

      count={safeCount}

    />

  );
      case 'enrollmentSummary':

  return <EnrollmentSummarySkeleton />;


case 'enrollmentGrid':

  return (

    <EnrollmentGridSkeleton

      count={safeCount}

    />

  );

      case 'grid':

        return (

          <View style={styles.grid}>

            {items.map((_, index) => (

              <View

                key={index}

                style={styles.gridItem}

              >

                <OpportunitySkeleton />

              </View>

            ))}

          </View>

        );

      case 'list':

        return (

          <View style={styles.list}>

            {items.map((_, index) => (

              <ListSkeleton key={index} />

            ))}

          </View>

        );

      case 'categories':

        return (

          <View style={styles.categories}>

            {items.map((_, index) => (

              <CategorySkeleton key={index} />

            ))}

          </View>

        );

      case 'banner':

        return (

          <SkeletonBlock

            height={160}

            borderRadius={radius['2xl']}

          />

        );

      case 'map':

        return (

          <SkeletonBlock

            height={
              dimensions.mapPreviewHeight
            }

            borderRadius={radius.xl}

          />

        );
        case 'detail':

        return <OpportunityDetailSkeleton />;

      default:

        return (

          <View style={styles.list}>

            {items.map((_, index) => (

              <SkeletonBlock

                key={index}

                height={16}

              />

            ))}

          </View>

        );

    }

  };

  if (!visible) return null;

  return (

    <View

      style={style}

      accessible

      accessibilityLabel={loadingLabel}

      accessibilityRole="progressbar"

      accessibilityState={{

        busy: true,

      }}

    >

      <Animated.View

        importantForAccessibility="no-hide-descendants"

        style={{ opacity }}

      >

        {renderContent()}

      </Animated.View>

    </View>

  );

}

// =====================================================
// ESTILOS
// =====================================================

const styles = StyleSheet.create({

  grid: {

    flexDirection: 'row',

    flexWrap: 'wrap',

    justifyContent: 'space-between',

    rowGap: spacing.sm,

  },

  gridItem: {

    width: '48%',

  },

  opportunityCard: {

    backgroundColor: colors.surface,

    borderRadius: radius.lg,

    borderColor: colors.border,

    borderWidth: 1,

    overflow: 'hidden',

  },

  imagePlaceholder: {

    width: '100%',

    aspectRatio:
      dimensions.opportunityImageRatio,

    backgroundColor: colors.skeleton,

  },

  cardContent: {

    padding: spacing.sm,

    gap: spacing.xs,

  },

  cardFooter: {

    marginTop: spacing.xxs,

    flexDirection: 'row',

    justifyContent: 'space-between',

  },

  list: {

    gap: spacing.sm,

  },

  listItem: {

    flexDirection: 'row',

    alignItems: 'center',

    backgroundColor: colors.surface,

    borderRadius: radius.lg,

    padding: spacing.sm,

    gap: spacing.sm,

  },

  listContent: {

    flex: 1,

    gap: spacing.xs,

  },

  categories: {

    flexDirection: 'row',

    flexWrap: 'wrap',

    gap: spacing.sm,

  },

  category: {

    width: 72,

    alignItems: 'center',

    gap: spacing.xs,

  },
  // ======================================================
// DETALLE DE OPORTUNIDAD
// ======================================================

detailContainer: {

  width: '100%',

  gap: spacing.md,

},

detailTabs: {

  flexDirection: 'row',

  gap: spacing.xs,

},

detailTab: {

  flex: 1,

  width: 0,

  minWidth: 0,

},

detailInformation: {

  gap: spacing.xs,

},

detailCard: {

  width: '100%',

  backgroundColor: colors.surface,

  borderWidth: 1,

  borderColor: colors.border,

  borderRadius: radius.lg,

  padding: spacing.md,

  gap: spacing.sm,

},
// ======================================================
// SKELETON DEL RESUMEN DE INSCRIPCIONES
// ======================================================

enrollmentSummary: {

  width: '100%',

  flexDirection: 'row',

  alignItems: 'stretch',

  gap: spacing.xs,

},

enrollmentSummaryVertical: {

  flexDirection: 'column',

},

enrollmentMetric: {

  flex: 1,

  minWidth: 0,

  backgroundColor: colors.surface,

  borderWidth: 1,

  borderColor: colors.border,

  borderRadius: radius.lg,

  alignItems: 'center',

  paddingVertical: spacing.sm,

  paddingHorizontal: spacing.xs,

  gap: spacing.xs,

},

enrollmentMetricHorizontal: {

  flex: 0,

  width: '100%',

  flexDirection: 'row',

  paddingHorizontal: spacing.md,

  gap: spacing.md,

},

enrollmentMetricContent: {

  width: '100%',

  alignItems: 'center',

  gap: spacing.xxs,

},

enrollmentMetricContentHorizontal: {

  flex: 1,

  width: undefined,

  minWidth: 0,

  alignItems: 'flex-start',

},

// ======================================================
// SKELETON DE TARJETAS DE INSCRIPCIÓN
// ======================================================

enrollmentGrid: {

  width: '100%',

  gap: spacing.sm,

},

enrollmentGridRow: {

  flexDirection: 'row',

  alignItems: 'stretch',

  gap: spacing.sm,

},

enrollmentGridCell: {

  flex: 1,

  minWidth: 0,

},

enrollmentCard: {

  flex: 1,

  minWidth: 0,

  backgroundColor: colors.surface,

  borderWidth: 1,

  borderColor: colors.border,

  borderRadius: radius.lg,

  padding: spacing.sm,

  gap: spacing.sm,

},

enrollmentCardBody: {

  flex: 1,

  gap: spacing.sm,

},

enrollmentTitle: {

  gap: spacing.xxs,

},

enrollmentMetadataRow: {

  flexDirection: 'row',

  alignItems: 'center',

  gap: spacing.xxs,

},

enrollmentCardActions: {

  marginTop: 'auto',

  borderTopWidth: 1,

  borderTopColor: colors.divider,

  paddingTop: spacing.sm,

  gap: spacing.xs,

},
// ======================================================
// SKELETON DE ORGANIZACIONES
// ======================================================

organizationGrid: {

  width: '100%',

  gap: spacing.sm,

},

organizationGridRow: {

  flexDirection: 'row',

  alignItems: 'stretch',

  gap: spacing.sm,

},

organizationGridCell: {

  flex: 1,

  minWidth: 0,

},

organizationCard: {

  flex: 1,

  minWidth: 0,

  backgroundColor: colors.surface,

  borderWidth: 1,

  borderColor: colors.border,

  borderRadius: radius.lg,

  overflow: 'hidden',

},

organizationCover: {

  borderTopLeftRadius: radius.lg - 1,

  borderTopRightRadius: radius.lg - 1,

},

organizationAvatar: {

  padding: 3,

  backgroundColor: colors.white,

  borderRadius: radius.lg,

},

organizationBody: {

  flex: 1,

  paddingHorizontal: spacing.sm,

  paddingTop: spacing.sm,

  paddingBottom: spacing.xxs,

  gap: spacing.sm,

},

organizationInfoRow: {

  flexDirection: 'row',

  alignItems: 'center',

  gap: spacing.xxs,

},

organizationFooter: {

  flexDirection: 'row',

  alignItems: 'center',

  justifyContent: 'space-between',

  borderTopWidth: 1,

  borderTopColor: colors.divider,

  minHeight: 48,

  marginTop: 'auto',

},
// ======================================================
// SKELETON DEL DETALLE INSTITUCIONAL
// MEJORAS UI/UX - ACTIVIDAD 2.2
// ======================================================

organizationDetailSkeleton: {

  width: '100%',

  gap: spacing.md,

},


// ======================================================
// IDENTIDAD INSTITUCIONAL
// ======================================================

organizationDetailIdentity: {

  width: '100%',

  backgroundColor: colors.surface,

  borderWidth: 1,

  borderColor: colors.border,

  borderRadius: radius.lg,

  overflow: 'hidden',

},

organizationDetailAvatar: {

  width: 96,

  height: 96,

  marginTop: -48,

  marginLeft: spacing.lg,

  padding: 4,

  borderRadius: radius.xl,

  backgroundColor: colors.white,

},

organizationDetailBody: {

  paddingHorizontal: spacing.lg,

  paddingTop: spacing.sm,

  paddingBottom: spacing.md,

  gap: spacing.xs,

},

organizationSkeletonNameRow: {

  flexDirection: 'row',

  alignItems: 'center',

  gap: spacing.xs,

},

organizationSkeletonLocationRow: {

  flexDirection: 'row',

  alignItems: 'center',

  gap: spacing.xxs,

},


// ======================================================
// PESTAÑAS
// ======================================================

organizationSkeletonTabs: {

  width: '100%',

  flexDirection: 'row',

  alignItems: 'stretch',

  borderBottomWidth: 1,

  borderBottomColor: colors.divider,

},

organizationSkeletonTab: {

  flex: 1,

  minWidth: 0,

  minHeight: 64,

  alignItems: 'center',

  justifyContent: 'center',

  paddingVertical: spacing.xs,

  paddingHorizontal: spacing.xxs,

  gap: spacing.xs,

},


// ======================================================
// ENCABEZADOS DE SECCIÓN
// ======================================================

organizationSkeletonSectionHeader: {

  width: '100%',

  flexDirection: 'row',

  alignItems: 'center',

  gap: spacing.sm,

},

organizationSkeletonSectionHeading: {

  flex: 1,

  minWidth: 0,

  gap: spacing.xs,

},

organizationSkeletonSection: {

  width: '100%',

  gap: spacing.md,

},


// ======================================================
// DESCRIPCIÓN INSTITUCIONAL
// ======================================================

organizationSkeletonInformation: {

  width: '100%',

  marginTop: spacing.xs,

  marginBottom: spacing.xs,

  paddingBottom: spacing.lg,

  borderBottomWidth: 1,

  borderBottomColor: colors.divider,

  gap: spacing.md,

},

organizationSkeletonDescription: {

  width: '100%',

  gap: 10,

},


// ======================================================
// REPUTACIÓN INSTITUCIONAL
// ======================================================

organizationSkeletonReputation: {

  width: '100%',

  backgroundColor: colors.surface,

  borderWidth: 1,

  borderColor: colors.border,

  borderRadius: radius.lg,

  padding: spacing.md,

  gap: spacing.md,

},

organizationSkeletonRatingRow: {

  flexDirection: 'row',

  flexWrap: 'wrap',

  alignItems: 'center',

  gap: spacing.lg,

},

organizationSkeletonScore: {

  minWidth: 90,

  alignItems: 'center',

  gap: spacing.xs,

  borderRightWidth: 1,

  borderRightColor: colors.divider,

  paddingRight: spacing.md,

},

organizationSkeletonRatingContent: {

  flexGrow: 1,

  flexBasis: 120,

  minWidth: 0,

  gap: spacing.sm,

},

organizationSkeletonStars: {

  flexDirection: 'row',

  flexWrap: 'wrap',

  alignItems: 'center',

  gap: spacing.xxs,

},

organizationSkeletonRatingNotice: {

  borderTopWidth: 1,

  borderTopColor: colors.divider,

  paddingTop: spacing.md,

  gap: spacing.xs,

},

// ======================================================
// SKELETON DE PERFIL
// ======================================================

profileSkeleton: {

  width: '100%',

},

profileSkeletonIdentity: {

  width: '100%',

  alignItems: 'center',

  paddingTop: 18,

  paddingBottom: spacing.lg,

  paddingHorizontal: spacing.lg,

  gap: spacing.sm,

  borderBottomWidth: 1,

  borderBottomColor: colors.divider,

  overflow: 'hidden',

},

profileSkeletonCover: {

  position: 'absolute',

  top: 0,

  left: 0,

  right: 0,

  height: 60,

  backgroundColor: colors.primarySoft,

},

profileSkeletonAvatarFrame: {

  width: 84,

  height: 84,

  borderRadius: 42,

  backgroundColor: colors.white,

  alignItems: 'center',

  justifyContent: 'center',

},

profileSkeletonEditButton: {

  marginTop: spacing.xs,

  maxWidth: 260,

},

profileSkeletonSection: {

  paddingHorizontal: spacing.lg,

  paddingTop: spacing.lg,

  paddingBottom: spacing.xs,

},

profileSkeletonRow: {

  width: '100%',

  minHeight: 68,

  flexDirection: 'row',

  alignItems: 'center',

  gap: spacing.sm,

  paddingVertical: spacing.sm,

},

profileSkeletonDivider: {

  borderBottomWidth: 1,

  borderBottomColor: colors.divider,

},

profileSkeletonRowContent: {

  flex: 1,

  minWidth: 0,

  gap: spacing.xs,

},
// ======================================================
// SKELETON DE REPUTACIÓN
// ======================================================

reputationSkeleton: {

  width: '100%',

  gap: spacing.md,

},

reputationSummarySkeleton: {

  width: '100%',

  backgroundColor: colors.surfaceSecondary,

  borderRadius: radius.lg,

  padding: spacing.lg,

  alignItems: 'center',

  gap: spacing.sm,

},

reputationStarsSkeleton: {

  flexDirection: 'row',

  justifyContent: 'center',

  gap: spacing.xxs,

},

reputationReviewSkeleton: {

  width: '100%',

  backgroundColor: colors.surface,

  borderWidth: 1,

  borderColor: colors.border,

  borderRadius: radius.lg,

  padding: spacing.md,

  gap: spacing.sm,

},

reputationReviewHeader: {

  flexDirection: 'row',

  alignItems: 'center',

  gap: spacing.sm,

},

reputationReviewContent: {

  flex: 1,

  minWidth: 0,

  gap: spacing.xs,

},
// ======================================================
// SKELETON DEL DETALLE ADMINISTRATIVO
// ======================================================

adminDetailSkeletonContainer: {

  width: '100%',

  backgroundColor: colors.surface,

},

adminDetailSkeletonSection: {

  width: '100%',

  paddingHorizontal: spacing.lg,

  paddingVertical: spacing.lg,

  borderBottomWidth: 1,

  borderBottomColor: colors.divider,

},

adminDetailSkeletonTitle: {

  marginBottom: spacing.md,

},

adminDetailSkeletonField: {

  paddingVertical: spacing.sm,

  gap: spacing.xxs,

},

adminDetailSkeletonStatusRow: {

  flexDirection: 'row',

  alignItems: 'center',

  justifyContent: 'space-between',

  gap: spacing.sm,

  paddingVertical: spacing.sm,

},

adminDetailSkeletonStatusValue: {

  width: '40%',

  flexDirection: 'row',

  alignItems: 'center',

  gap: spacing.xs,

},
});