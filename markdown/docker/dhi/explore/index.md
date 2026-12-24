<!-- 원문: https://docs.docker.com/dhi/explore/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Hardened Images 살펴보기

Docker Hardened Images(DHI)는 Docker가 유지 관리하는, 최소화되고 안전하며 프로덕션에 바로 사용할 수 있는 컨테이너 기본 이미지 및 애플리케이션 이미지입니다. 취약점을 줄이고 규정 준수를 간소화하도록 설계된 DHI는 도구를 거의 또는 전혀 바꾸지 않고도 기존 Docker 기반 워크플로에 쉽게 통합됩니다.

이 섹션에서는 Docker Hardened Images가 무엇인지, 어떻게 빌드되고 테스트되는지, 어떤 유형이 있는지, Docker와 사용자가 책임을 어떻게 나누는지 알아봅니다.

## Docker Hardened Images 자세히 알아보기

- [강화된 이미지란 무엇이며 왜 사용하나요?](what.md): 강화된 이미지가 무엇인지, Docker Hardened Images가 어떻게 빌드되는지, 일반적인 기본 이미지 및 애플리케이션 이미지와 무엇이 다른지, 왜 사용해야 하는지 알아봅니다.
- [강화된 시스템 패키지](hardened-packages.md): Docker가 시스템 패키지를 소스에서 빌드하고, 보안 수정을 적용하고, 검증 가능한 빌드 출처 증명을 제공하는 방법을 알아봅니다.
- [빌드 프로세스](build-process.md): Docker가 보안에 중점을 둔 자동화 파이프라인으로 Docker Hardened Images를 빌드, 테스트, 유지 관리하는 방법을 알아봅니다.
- [이미지 유형](available.md): Docker Hardened Images 카탈로그에서 제공하는 다양한 이미지 유형, 배포판, 변형에 대해 알아봅니다.
- [스캐너 통합](scanner-integrations.md): 어떤 취약점 스캐너가 Docker Hardened Images와 통합되고 OpenVEX 같은 개방형 표준을 지원하는지 알아봅니다.
- [이미지 테스트](test.md): Docker Hardened Images의 표준 준수, 기능, 보안을 자동으로 테스트하는 방법을 확인합니다.
- [악성 코드 스캔](malware-scanning.md): Docker가 Docker Hardened Images에서 바이러스와 악성 코드를 스캔하는 방법과 스캔 증명을 보고 검증하는 방법을 알아봅니다.
- [책임 개요](responsibility.md): 안전한 소프트웨어 공급망의 일부로 Docker Hardened Images를 사용할 때 Docker의 역할과 사용자의 책임을 이해합니다.
- [EU 데이터 상주](eu-region.md): 구독이 EU 리전에 있을 때 Docker가 미러링된 이미지와 사용자 지정 이미지를 EU에 저장하는 방법을 알아봅니다.
- [보안 개념](security-concepts/index.md): 서명된 증명, 변경 불가능한 다이제스트, SLSA, VEX 등 Docker Hardened Images의 핵심 개념을 알아봅니다.
