#version 450

layout(binding = 0) uniform UniformBufferObject {
    mat4 model;
    mat4 view;
    mat4 projection;
} ubo;

layout(location = 0) in vec3 inPosition;

layout(location = 0) out vec3 fragTexCoord;

void main() {
    // Use position as texture coordinate for cubemap sampling
    fragTexCoord = inPosition;
    
    // Remove translation from view matrix (only keep rotation)
    mat4 viewNoTranslation = mat4(mat3(ubo.view));
    
    // Transform position
    vec4 pos = ubo.projection * viewNoTranslation * vec4(inPosition, 1.0);
    
    // Set depth to maximum (1.0) so skybox is always behind everything
    gl_Position = pos.xyww;
}
