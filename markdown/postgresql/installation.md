<!-- 원문: https://www.postgresql.org/docs/19/installation.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 17장. 소스 코드로 설치하기 {#INSTALLATION}

이 장에서는 소스 코드 배포판을 사용하여 PostgreSQL을 설치하는 방법을 설명합니다. RPM이나 Debian 패키지처럼 미리 패키징된 배포판을 설치한다면 이 장을 건너뛰고 대신 [16장](install-binaries.md)을 참고하세요.

**목차**

-   [17.1. 요구 사항](install-requirements.md)
-   [17.2. 소스 얻기](install-getsource.md)
-   [17.3. Autoconf와 Make를 사용한 빌드 및 설치](install-make.md)
    -   [17.3.1. 요약](install-make.md#INSTALL-SHORT-MAKE)
    -   [17.3.2. 설치 절차](install-make.md#INSTALL-PROCEDURE-MAKE)
    -   [17.3.3. `configure` 옵션](install-make.md#CONFIGURE-OPTIONS)
    -   [17.3.4. `configure` 환경 변수](install-make.md#CONFIGURE-ENVVARS)
-   [17.4. Meson을 사용한 빌드 및 설치](install-meson.md)
    -   [17.4.1. 요약](install-meson.md#INSTALL-SHORT-MESON)
    -   [17.4.2. 설치 절차](install-meson.md#INSTALL-PROCEDURE-MESON)
    -   [17.4.3. `meson setup` 옵션](install-meson.md#MESON-OPTIONS)
    -   [17.4.4. `meson` 빌드 대상](install-meson.md#TARGETS-MESON)
-   [17.5. 설치 후 설정](install-post.md)
    -   [17.5.1. 공유 라이브러리](install-post.md#INSTALL-POST-SHLIBS)
    -   [17.5.2. 환경 변수](install-post.md#INSTALL-POST-ENV-VARS)
-   [17.6. 지원되는 플랫폼](supported-platforms.md)
-   [17.7. 플랫폼별 참고 사항](installation-platform-notes.md)
    -   [17.7.1. AIX](installation-platform-notes.md#INSTALLATION-NOTES-AIX)
    -   [17.7.2. Cygwin](installation-platform-notes.md#INSTALLATION-NOTES-CYGWIN)
    -   [17.7.3. macOS](installation-platform-notes.md#INSTALLATION-NOTES-MACOS)
    -   [17.7.4. MinGW](installation-platform-notes.md#INSTALLATION-NOTES-MINGW)
    -   [17.7.5. Solaris](installation-platform-notes.md#INSTALLATION-NOTES-SOLARIS)
    -   [17.7.6. Visual Studio](installation-platform-notes.md#INSTALLATION-NOTES-VISUAL-STUDIO)
