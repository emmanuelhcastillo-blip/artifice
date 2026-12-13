// ARTÍFICE · material del mundo (render integrado de Unity).
// Textura proyectada en coordenadas del mundo (no necesita UV) y teñida con el color de vértice,
// así cada casa, calle o parque puede tener su color sin crear un material por objeto.
Shader "Artifice/Mundo"
{
    Properties
    {
        _MainTex ("Textura", 2D) = "white" {}
        _Color ("Tinte", Color) = (1,1,1,1)
        _Escala ("Repeticiones por metro", Float) = 0.25
        _Brillo ("Brillo", Range(0,1)) = 0.12
    }
    SubShader
    {
        Tags { "RenderType"="Opaque" }
        LOD 200

        CGPROGRAM
        #pragma surface surf Standard fullforwardshadows vertex:vert
        #pragma target 3.0

        sampler2D _MainTex;
        fixed4 _Color;
        float _Escala;
        half _Brillo;

        struct Input
        {
            float4 color : COLOR;
            float3 worldPos;
            float3 worldNormal;
        };

        void vert (inout appdata_full v, out Input o)
        {
            UNITY_INITIALIZE_OUTPUT(Input, o);
            o.color = v.color;
        }

        void surf (Input IN, inout SurfaceOutputStandard o)
        {
            float3 n = abs(IN.worldNormal);
            float2 uv = IN.worldPos.xz;
            if (n.y < 0.6) uv = (n.x > n.z) ? IN.worldPos.zy : IN.worldPos.xy;
            fixed4 t = tex2D(_MainTex, uv * _Escala);
            o.Albedo = t.rgb * _Color.rgb * IN.color.rgb;
            o.Metallic = 0;
            o.Smoothness = _Brillo;
            o.Alpha = 1;
        }
        ENDCG
    }
    FallBack "Diffuse"
}
