package com.coursework.restaurantbooking.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class SpaForwardController {

    @GetMapping({"/", "/login", "/register", "/reservations", "/admin", "/restaurants/{id:[0-9]+}"})
    public String forwardToIndex() {
        return "forward:/index.html";
    }
}
