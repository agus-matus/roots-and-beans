package cl.rootsandbeans.controller;

import java.security.Principal;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class SessionController{
    @GetMapping("/csrf")
    public CsrfToken csrf(CsrfToken token){
        return token;
    }

    @GetMapping("/session")
    public String session(Principal principal){
        return principal.getName();
    }
}
