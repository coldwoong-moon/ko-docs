<!-- 원문: https://docs.docker.com/dhi/explore/security-concepts/distroless/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 최소 이미지 또는 distroless 이미지

최소 이미지는 distroless 이미지라고도 하며, 패키지 관리자, 셸, 심지어 기반 운영 체제 배포판까지 불필요한 구성 요소를 제거한 컨테이너 이미지입니다. Docker Hardened Images(DHI)는 취약점을 줄이고 안전한 소프트웨어 제공을 적용하기 위해 이 최소화 방식을 채택합니다. [Docker Official Images](../../../docker-hub/image-library/trusted-content.md#docker-official-images)와 [Docker Verified Publisher 이미지](../../../docker-hub/image-library/trusted-content.md#verified-publisher-images)도 최소화와 보안에 관한 비슷한 모범 사례를 따르지만, 더 폭넓은 사용 사례와의 호환성을 보장하기 위해 그만큼 많이 제거되어 있지 않을 수 있습니다.

## 최소 이미지 또는 distroless 이미지란 무엇인가요?

기존 컨테이너 이미지에는 전체 OS가 포함되며, 이는 대개 애플리케이션을 실행하는 데 필요한 것보다 많습니다. 반면 최소 이미지 또는 distroless 이미지에는 다음만 포함됩니다.

- 애플리케이션 바이너리
- 런타임 의존성(예: libc, Java, Python)
- 명시적으로 필요한 구성이나 메타데이터

일반적으로 다음은 제외됩니다.

- OS 도구(예: `ls`, `ps`, `cat`)
- 셸(예: `sh`, `bash`)
- 패키지 관리자(예: `apt`, `apk`)
- 디버깅 유틸리티(예: `curl`, `wget`, `strace`)

Docker Hardened Images는 이 모델을 기반으로 하여 더 작고 안전한 런타임 표면을 보장합니다.

## 얻을 수 있는 이점

| 이점 | 설명 |
|---|---|
| 더 작은 공격 표면 | 구성 요소가 적을수록 취약점이 줄고 CVE에 덜 노출됨 |
| 더 빠른 시작 | 이미지 크기가 작아 풀과 시작 시간이 단축됨 |
| 보안 강화 | 셸과 패키지 관리자가 없어 침해되더라도 공격자가 할 수 있는 일이 제한됨 |
| 규정 준수 개선 | 특히 SBOM과 증명이 있어 감사와 검증이 더 쉬움 |

## 일반적인 절충 사항 해결하기

최소 이미지와 distroless 이미지는 강력한 보안 이점을 제공하지만, 컨테이너로 작업하는 방식이 달라질 수 있습니다. Docker Hardened Images는 보안을 강화하면서도 생산성을 유지하도록 설계되었습니다.

| 우려 사항 | Docker Hardened Images가 도움이 되는 방식 |
|---|---|
| 디버깅 용이성 | 강화된 이미지는 기본적으로 셸과 CLI 도구를 제외합니다. [Docker Debug](../../../reference/cli/docker/debug.md)를 사용하면 원본 컨테이너를 수정하지 않고 문제 해결을 위한 디버그 사이드카를 일시적으로 연결할 수 있습니다. |
| 익숙함 | DHI는 Alpine과 Debian 변형을 포함한 여러 기본 이미지를 지원하므로, 익숙한 환경을 선택하면서도 강화 관행의 이점을 누릴 수 있습니다. |
| 유연성 | 런타임 불변성은 컨테이너를 보호하는 데 도움이 됩니다. 멀티 스테이지 빌드와 CI/CD를 사용하여 변경을 통제하고, 개발 중에는 필요에 따라 개발 중심의 기본 이미지를 사용하세요. |

Docker Hardened Images는 최소화와 실용적인 도구 사이의 균형을 맞춰, 보안이나 신뢰성을 희생하지 않고 최신 개발 워크플로를 지원합니다.

## 최소 이미지 사용 모범 사례

- 멀티 스테이지 빌드를 사용하여 빌드 시점 환경과 런타임 환경을 분리합니다.
- 대화형 검사가 아니라 CI 파이프라인을 사용하여 이미지 동작을 검증합니다.
- 런타임에 필요한 의존성을 Dockerfile에 명시적으로 포함합니다.
- 최소 이미지에서도 Docker Scout를 사용하여 CVE를 지속적으로 모니터링합니다.

Docker Hardened Images를 통해 최소 이미지 또는 distroless 이미지를 도입하면 자동화, 명확성, 위험 감소를 위해 설계된, 더 안전하고 예측 가능하며 프로덕션에 바로 사용할 수 있는 컨테이너 환경을 얻게 됩니다.
