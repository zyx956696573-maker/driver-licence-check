package com.example.serviceuniverse.controller;

import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@CrossOrigin(origins = "*") // 允许所有来源访问（开发阶段用）
public class DriverCheckController {

    @PostMapping("/check-driver")
    public Map<String, String> checkDriver(@RequestBody Map<String, String> request) {
        String name = request.get("name");
        String licenseNumber = request.get("licenseNumber");
        String dob = request.get("dob");
        Map<String, String> response = new HashMap<>();

        // 模拟判断逻辑（你可以自由更改）
        if (licenseNumber != null && licenseNumber.startsWith("A")) {
            response.put("status", "有效");
            response.put("message", "驾驶证状态正常");
        } else {
            response.put("status", "无效");
            response.put("message", "驾驶证号无效或过期");
        }

        return response;
    }
}