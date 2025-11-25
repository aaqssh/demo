cmake_minimum_required(VERSION 3.19)
project(QtVulkan LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

# Enable Qt's automoc/autouic/autorcc
set(CMAKE_AUTOMOC ON)
set(CMAKE_AUTOUIC ON)
set(CMAKE_AUTORCC ON)

# Find Qt (optional - remove if not using Qt widgets)
find_package(Qt6 6.5 COMPONENTS Core Gui Widgets Multimedia)

# User Defined Paths
set(VULKAN_PATH "C:/VulkanSDK/vulkan")
set(GLFW_PATH   "C:/dev/glfw")
set(ASSIMP_PATH "C:/dev/assimp")
set(GLM_PATH    "C:/dev/glm")

# Create Executable FIRST
add_executable(QtVulkan main.cpp)

# Include Directories (AFTER add_executable)
target_include_directories(QtVulkan PRIVATE
    ${CMAKE_CURRENT_SOURCE_DIR}
    "${VULKAN_PATH}/include"
    "${GLFW_PATH}/include"
    "${ASSIMP_PATH}/include"
    "${GLM_PATH}"
)

# Link Libraries
target_link_libraries(QtVulkan PRIVATE
    "${VULKAN_PATH}/Lib/vulkan-1.lib"
    "${GLFW_PATH}/lib/glfw3dll.lib"
    "${ASSIMP_PATH}/lib/assimp.lib"
)

# Link Qt if found
if(Qt6_FOUND)
    target_link_libraries(QtVulkan PRIVATE
        Qt6::Core
        Qt6::Gui
        Qt6::Widgets
        Qt6::Multimedia
    )
endif()

# Copy DLLs to build directory
add_custom_command(TARGET QtVulkan POST_BUILD
    COMMAND ${CMAKE_COMMAND} -E copy_if_different
        "${GLFW_PATH}/lib/glfw3.dll"
        $<TARGET_FILE_DIR:QtVulkan>
)

add_custom_command(TARGET QtVulkan POST_BUILD
    COMMAND ${CMAKE_COMMAND} -E copy_if_different
        "${ASSIMP_PATH}/bin/assimp-vc143-mt.dll"
        $<TARGET_FILE_DIR:QtVulkan>
)
# Find glslangValidator
find_program(GLSL_VALIDATOR glslangValidator
    HINTS "${VULKAN_PATH}/Bin"
)

# Compile shaders
set(SHADER_DIR ${CMAKE_CURRENT_SOURCE_DIR})

add_custom_command(
    OUTPUT ${SHADER_DIR}/vert.spv
    COMMAND ${GLSL_VALIDATOR} -V ${SHADER_DIR}/shader.vert -o ${SHADER_DIR}/vert.spv
    DEPENDS ${SHADER_DIR}/shader.vert
    COMMENT "Compiling vertex shader"
)

add_custom_command(
    OUTPUT ${SHADER_DIR}/frag.spv
    COMMAND ${GLSL_VALIDATOR} -V ${SHADER_DIR}/shader.frag -o ${SHADER_DIR}/frag.spv
    DEPENDS ${SHADER_DIR}/shader.frag
    COMMENT "Compiling fragment shader"
)

add_custom_target(Shaders DEPENDS ${SHADER_DIR}/vert.spv ${SHADER_DIR}/frag.spv)
add_dependencies(QtVulkan Shaders)

# Copy skybox images to build directory
set(SKYBOX_IMAGES
    right.jpg
    left.jpg
    up.jpg
    down.jpg
    front.jpg
    back.jpg
)

foreach(IMAGE ${SKYBOX_IMAGES})
    add_custom_command(TARGET QtVulkan POST_BUILD
        COMMAND ${CMAKE_COMMAND} -E copy_if_different
            "${CMAKE_CURRENT_SOURCE_DIR}/${IMAGE}"
            $<TARGET_FILE_DIR:QtVulkan>
        COMMENT "Copying ${IMAGE} to build directory"
    )
endforeach()
