// ARTÍFICE · jugador en primera persona con CharacterController.
// Lee el movimiento de ControlTactil (teléfono) o del teclado y ratón (editor).
// No cae hasta que el suelo de su tesela existe, para no atravesar el mapa al arrancar.
using UnityEngine;

namespace Artifice
{
    [RequireComponent(typeof(CharacterController))]
    public class Jugador : MonoBehaviour
    {
        public float velocidad = 4.5f;
        public float velocidadCorrer = 8f;
        public float salto = 5.5f;
        public float gravedad = -20f;
        public float sensibilidad = 0.12f;

        public Camera Camara { get; private set; }
        public bool EnSuelo => cc != null && cc.isGrounded;
        public bool Activo { get; private set; }

        CharacterController cc;
        float yaw, pitch, vy;

        public static Jugador Crear(Vector3 posicion)
        {
            var go = new GameObject("Jugador");
            go.transform.position = posicion;
            var cc = go.AddComponent<CharacterController>();
            cc.height = 1.75f;
            cc.radius = 0.3f;
            cc.center = new Vector3(0, 0.875f, 0);
            cc.stepOffset = 0.45f;
            cc.slopeLimit = 50f;
            var j = go.AddComponent<Jugador>();

            var camGo = new GameObject("Camara");
            camGo.transform.SetParent(go.transform, false);
            camGo.transform.localPosition = new Vector3(0, 1.62f, 0);
            var cam = camGo.AddComponent<Camera>();
            cam.nearClipPlane = 0.08f;
            cam.farClipPlane = 1200f;
            cam.fieldOfView = 68f;
            cam.clearFlags = CameraClearFlags.SolidColor;
            cam.backgroundColor = new Color(0.62f, 0.78f, 0.92f);
            camGo.AddComponent<AudioListener>();
            camGo.tag = "MainCamera";
            j.Camara = cam;
            return j;
        }

        void Awake()
        {
            cc = GetComponent<CharacterController>();
            yaw = transform.eulerAngles.y;
        }

        void Update()
        {
            if (!Activo)
            {
                IntentarAparecer();
                return;
            }

            float dt = Mathf.Min(Time.deltaTime, 0.05f);
            Vector2 mirar = ControlTactil.Mirar;
            Vector2 mover = ControlTactil.Mover;
            bool correr = ControlTactil.Correr;
            bool saltar = ControlTactil.ConsumirSalto();

#if UNITY_EDITOR || UNITY_STANDALONE
            if (Input.GetMouseButton(1))
                mirar += new Vector2(Input.GetAxis("Mouse X"), Input.GetAxis("Mouse Y")) * 12f;
            var teclas = new Vector2(Input.GetAxisRaw("Horizontal"), Input.GetAxisRaw("Vertical"));
            if (teclas.sqrMagnitude > 0) mover = Vector2.ClampMagnitude(teclas, 1);
            if (Input.GetKey(KeyCode.LeftShift)) correr = true;
            if (Input.GetKeyDown(KeyCode.Space)) saltar = true;
#endif

            yaw += mirar.x * sensibilidad;
            pitch = Mathf.Clamp(pitch - mirar.y * sensibilidad, -80f, 80f);
            transform.rotation = Quaternion.Euler(0, yaw, 0);
            Camara.transform.localRotation = Quaternion.Euler(pitch, 0, 0);

            Vector3 dir = transform.right * mover.x + transform.forward * mover.y;
            float v = correr ? velocidadCorrer : velocidad;

            if (cc.isGrounded)
            {
                vy = -2f;
                if (saltar) vy = salto;
            }
            vy += gravedad * dt;

            cc.Move((dir * v + Vector3.up * vy) * dt);

            // Rescate: si cae por debajo del suelo (hueco en la malla o mar), vuelve arriba.
            var mundo = MundoMatanzas.Instancia;
            if (mundo != null && mundo.Listo)
            {
                float h = mundo.Altura(transform.position);
                if (transform.position.y < h - 3f) Colocar(transform.position.x, transform.position.z);
            }
        }

        void IntentarAparecer()
        {
            var mundo = MundoMatanzas.Instancia;
            if (mundo == null || !mundo.Listo) return;
            Vector3 p = transform.position;
            if (Physics.Raycast(new Vector3(p.x, 600f, p.z), Vector3.down, out RaycastHit hit, 1200f))
            {
                cc.enabled = false;
                transform.position = hit.point + Vector3.up * 0.2f;
                cc.enabled = true;
                Activo = true;
            }
        }

        void Colocar(float x, float z)
        {
            cc.enabled = false;
            if (Physics.Raycast(new Vector3(x, 600f, z), Vector3.down, out RaycastHit hit, 1200f))
                transform.position = hit.point + Vector3.up * 0.3f;
            else
                transform.position = new Vector3(x, MundoMatanzas.Instancia.Altura(new Vector3(x, 0, z)) + 2f, z);
            cc.enabled = true;
            vy = 0;
        }
    }
}
