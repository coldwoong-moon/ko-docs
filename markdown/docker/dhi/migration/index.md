<!-- 원문: https://docs.docker.com/dhi/migration/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 마이그레이션

이 섹션에서는 애플리케이션을 Docker Hardened Images(DHI)로 마이그레이션하는 지침을 제공합니다. DHI로 마이그레이션하면 보안 기능이 내장된 강화된 기본 이미지를 활용하여 컨테이너화된 애플리케이션의 보안 태세를 강화할 수 있습니다.

## 마이그레이션 경로

필요에 가장 잘 맞는 마이그레이션 방식을 선택하세요.

- [Gordon으로 마이그레이션하기](migrate-with-ai.md): Gordon을 사용하여 지침 및 권장 사항과 함께 Dockerfile을 Docker Hardened Images로 자동 마이그레이션합니다.
- [Alpine 또는 Debian 이미지에서 마이그레이션하기](migrate-from-doi.md): Docker Official Images(Alpine 또는 Debian 기반)에서 Docker Hardened Images로 이동하기 위한 수동 마이그레이션 가이드입니다.
- [Ubuntu에서 마이그레이션하기](migrate-from-ubuntu.md): Ubuntu 기반 이미지에서 Docker Hardened Images로 전환하기 위한 수동 마이그레이션 가이드입니다.
- [Wolfi에서 마이그레이션하기](migrate-from-wolfi.md): Wolfi 기반 이미지에서 Docker Hardened Images로 전환하기 위한 수동 마이그레이션 가이드입니다.

## 자료

- [마이그레이션 체크리스트](checklist.md): Docker Hardened Images로 성공적으로 전환하기 위한 마이그레이션 고려 사항의 포괄적인 체크리스트입니다.
- [예시](examples/index.md): 마이그레이션 과정을 안내하는, 여러 프로그래밍 언어와 프레임워크의 Dockerfile 마이그레이션 예시입니다.
