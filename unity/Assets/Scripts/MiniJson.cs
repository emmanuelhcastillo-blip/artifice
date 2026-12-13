// ARTÍFICE · lector de JSON pequeño (los datos del mapa mezclan números, textos y listas en un mismo arreglo,
// algo que JsonUtility de Unity no sabe leer).
// Devuelve: Dictionary<string, object>, List<object>, double, string, bool o null.
using System.Collections.Generic;
using System.Globalization;
using System.Text;

namespace Artifice
{
    public static class MiniJson
    {
        public static object Leer(string texto)
        {
            int i = 0;
            return Valor(texto, ref i);
        }

        static void Espacios(string s, ref int i)
        {
            while (i < s.Length && char.IsWhiteSpace(s[i])) i++;
        }

        static object Valor(string s, ref int i)
        {
            Espacios(s, ref i);
            if (i >= s.Length) return null;
            char c = s[i];
            if (c == '{') return Objeto(s, ref i);
            if (c == '[') return Lista(s, ref i);
            if (c == '"') return Texto(s, ref i);
            if (c == 't') { i += 4; return true; }
            if (c == 'f') { i += 5; return false; }
            if (c == 'n') { i += 4; return null; }
            return Numero(s, ref i);
        }

        static Dictionary<string, object> Objeto(string s, ref int i)
        {
            var d = new Dictionary<string, object>();
            i++;
            while (true)
            {
                Espacios(s, ref i);
                if (i >= s.Length) return d;
                if (s[i] == '}') { i++; return d; }
                if (s[i] == ',') { i++; continue; }
                string clave = Texto(s, ref i);
                Espacios(s, ref i);
                if (i < s.Length && s[i] == ':') i++;
                d[clave] = Valor(s, ref i);
            }
        }

        static List<object> Lista(string s, ref int i)
        {
            var l = new List<object>();
            i++;
            while (true)
            {
                Espacios(s, ref i);
                if (i >= s.Length) return l;
                if (s[i] == ']') { i++; return l; }
                if (s[i] == ',') { i++; continue; }
                l.Add(Valor(s, ref i));
            }
        }

        static string Texto(string s, ref int i)
        {
            var sb = new StringBuilder();
            i++;
            while (i < s.Length)
            {
                char c = s[i++];
                if (c == '"') break;
                if (c != '\\' || i >= s.Length) { sb.Append(c); continue; }
                char e = s[i++];
                switch (e)
                {
                    case 'n': sb.Append('\n'); break;
                    case 't': sb.Append('\t'); break;
                    case 'r': sb.Append('\r'); break;
                    case 'b': sb.Append('\b'); break;
                    case 'f': sb.Append('\f'); break;
                    case 'u':
                        if (i + 4 <= s.Length)
                        {
                            sb.Append((char)int.Parse(s.Substring(i, 4), NumberStyles.HexNumber, CultureInfo.InvariantCulture));
                            i += 4;
                        }
                        break;
                    default: sb.Append(e); break;
                }
            }
            return sb.ToString();
        }

        static object Numero(string s, ref int i)
        {
            int ini = i;
            while (i < s.Length && "+-0123456789.eE".IndexOf(s[i]) >= 0) i++;
            if (i == ini) { i++; return null; }
            double v;
            double.TryParse(s.Substring(ini, i - ini), NumberStyles.Float, CultureInfo.InvariantCulture, out v);
            return v;
        }

        // Ayudas para leer los datos del mapa sin repetir conversiones.
        public static double Num(object o, double porDefecto = 0)
        {
            return o is double d ? d : porDefecto;
        }

        public static List<object> Lis(object o)
        {
            return o as List<object>;
        }

        public static List<object> Lis(List<object> l, int k)
        {
            return (l != null && k < l.Count) ? l[k] as List<object> : null;
        }

        public static string Tex(object o)
        {
            return o as string ?? "";
        }
    }
}
