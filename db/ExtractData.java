// ExtractData.java
// 用法：javac ExtractData.java && java ExtractData > init-db.json
// 该程序读取原 Java 项目的 dorm_order_data.ser（项目根目录），输出 JSON 到 stdout
// 然后把 JSON 内容粘到微信云开发控制台的「数据库管理 → 导入」即可。

import java.io.*;
import java.util.*;

public class ExtractData {

    static String esc(String s) {
        if (s == null) return "";
        StringBuilder sb = new StringBuilder("\"");
        for (char c : s.toCharArray()) {
            if (c == '"' || c == '\\') sb.append('\\').append(c);
            else if (c == '\n') sb.append("\\n");
            else if (c == '\r') sb.append("\\r");
            else if (c == '\t') sb.append("\\t");
            else sb.append(c);
        }
        sb.append('"');
        return sb.toString();
    }

    @SuppressWarnings("unchecked")
    public static void main(String[] args) throws Exception {
        File serFile = new File("dorm_order_data.ser");
        if (!serFile.exists()) {
            System.err.println("找不到 dorm_order_data.ser，请把本程序放到原 Java 项目根目录运行。");
            System.exit(1);
        }
        Map<String, Object> data;
        try (ObjectInputStream ois = new ObjectInputStream(new FileInputStream(serFile))) {
            data = (Map<String, Object>) ois.readObject();
        }

        System.out.println("{");
        System.out.println("  \"_comment\": \"这是从 dorm_order_data.ser 导出的数据，按下面格式导入到云数据库即可。\",");
        System.out.println("  \"collections\": {");

        // users
        List<Map<String, Object>> users = (List<Map<String, Object>>) data.getOrDefault("users", new ArrayList<>());
        System.out.println("    \"users\": [");
        boolean first = true;
        for (Map<String, Object> u : users) {
            if (!first) System.out.println(",");
            first = false;
            // 注意：云数据库里 _openid 字段是系统注入的；这里 username 沿用
            System.out.print("      { \"username\": " + esc((String) u.get("name"))
                    + ", \"password\": " + esc((String) u.get("password"))
                    + ", \"integral\": " + u.getOrDefault("integral", 0)
                    + ", \"isAdmin\": " + u.getOrDefault("isAdmin", false) + " }");
        }
        System.out.println();
        System.out.println("    ],");

        // categories
        List<Map<String, Object>> cats = (List<Map<String, Object>>) data.getOrDefault("categories", new ArrayList<>());
        System.out.println("    \"categories\": [");
        first = true;
        for (Map<String, Object> c : cats) {
            if (!first) System.out.println(",");
            first = false;
            System.out.print("      { \"categoryId\": " + esc((String) c.get("categoryId"))
                    + ", \"name\": " + esc((String) c.get("categoryName")) + " }");
        }
        System.out.println();
        System.out.println("    ],");

        // tasks
        List<Map<String, Object>> tasks = (List<Map<String, Object>>) data.getOrDefault("tasks", new ArrayList<>());
        System.out.println("    \"tasks\": [");
        first = true;
        for (Map<String, Object> t : tasks) {
            if (!first) System.out.println(",");
            first = false;
            System.out.print("      { \"taskId\": " + esc((String) t.get("id"))
                    + ", \"name\": " + esc((String) t.get("name"))
                    + ", \"integral\": " + t.getOrDefault("taskIntegral", 0) + " }");
        }
        System.out.println();
        System.out.println("    ],");

        // dishes
        List<Map<String, Object>> dishes = (List<Map<String, Object>>) data.getOrDefault("dishes", new ArrayList<>());
        System.out.println("    \"dishes\": [");
        first = true;
        for (Map<String, Object> d : dishes) {
            if (!first) System.out.println(",");
            first = false;
            System.out.print("      { \"dishId\": " + esc((String) d.get("id"))
                    + ", \"name\": " + esc((String) d.get("name"))
                    + ", \"integral\": " + d.getOrDefault("dishIntegral", 0)
                    + ", \"stock\": " + d.getOrDefault("stock", 0)
                    + ", \"imgPath\": " + esc((String) d.get("imgPath"))
                    + ", \"categoryId\": " + esc((String) d.get("categoryIdRef")) + " }");
        }
        System.out.println();
        System.out.println("    ],");

        System.out.println("    \"records\": []");
        System.out.println("  }");
        System.out.println("}");
    }
}
