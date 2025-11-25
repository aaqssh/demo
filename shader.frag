#version 450

layout(binding = 1) uniform LightUniformBuffer {
    vec3 lightDirection;
    vec3 lightColor;
    vec3 cameraPos;
    float ambientStrength;
    float diffuseStrength;
    float specularStrength;
    float shininess;
} light;

layout(location = 0) in vec3 fragNormal;
layout(location = 1) in vec3 fragWorldPos;
layout(location = 2) in float fragHeight;

layout(location = 0) out vec4 outColor;

void main() {
    // Normalize vectors
    vec3 normal = normalize(fragNormal);
    vec3 lightDir = normalize(-light.lightDirection);
    vec3 viewDir = normalize(light.cameraPos - fragWorldPos);
    
    // Height-based base color
    vec3 baseColor;
    float h = fragHeight / 2.0;
    
    if (h < -0.5) {
        baseColor = vec3(0.15, 0.35, 0.15);  // Deep valleys - dark green
    } else if (h < 0.0) {
        baseColor = vec3(0.25, 0.65, 0.25);  // Low areas - green
    } else if (h < 0.5) {
        baseColor = vec3(0.65, 0.55, 0.35);  // Mid areas - brown/tan
    } else {
        baseColor = vec3(0.95, 0.95, 1.0);   // Peaks - white/gray
    }
    
    // Ambient lighting
    vec3 ambient = light.ambientStrength * light.lightColor * baseColor;
    
    // Diffuse lighting
    float diff = max(dot(normal, lightDir), 0.0);
    vec3 diffuse = light.diffuseStrength * diff * light.lightColor * baseColor;
    
    // Specular lighting (Blinn-Phong for better highlights)
    vec3 halfwayDir = normalize(lightDir + viewDir);
    float spec = pow(max(dot(normal, halfwayDir), 0.0), light.shininess);
    vec3 specular = light.specularStrength * spec * light.lightColor;
    
    // Combine all lighting
    vec3 finalColor = ambient + diffuse + specular;
    
    // Slight atmospheric fog effect (optional)
    float distance = length(light.cameraPos - fragWorldPos);
    float fogFactor = exp(-distance * 0.01);
    fogFactor = clamp(fogFactor, 0.0, 1.0);
    vec3 fogColor = vec3(0.6, 0.7, 0.8) * light.ambientStrength;
    finalColor = mix(fogColor, finalColor, fogFactor);
    
    outColor = vec4(finalColor, 1.0);
}
