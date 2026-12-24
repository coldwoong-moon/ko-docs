<!-- 원문: https://docs.docker.com/dhi/explore/security-concepts/glibc-musl/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Hardened Images의 glibc 및 musl 지원

Docker Hardened Images(DHI)는 더 넓은 오픈 소스 및 엔터프라이즈 소프트웨어 생태계와의 호환성을 희생하지 않으면서 보안을 우선하도록 빌드됩니다. 이러한 호환성의 핵심 요소는 일반적인 Linux 표준 라이브러리인 `glibc`와 `musl`을 지원하는 것입니다.

## glibc와 musl이란 무엇인가요?

Linux 기반 컨테이너를 실행할 때, 이미지의 C 라이브러리는 애플리케이션이 운영 체제와 상호 작용하는 방식에서 핵심적인 역할을 합니다. 대부분의 최신 Linux 배포판은 다음 표준 C 라이브러리 중 하나에 의존합니다.

- `glibc`(GNU C Library): Debian, Ubuntu, Red Hat Enterprise Linux 같은
    주류 배포판의 표준 C 라이브러리입니다. 폭넓게 지원되며, 일반적으로 언어,
    프레임워크, 엔터프라이즈 소프트웨어 전반에서 호환성이 가장 높은 옵션으로
    여겨집니다.

- `musl`: `glibc`의 가벼운 대안으로, Alpine Linux 같은 최소 배포판에서
    흔히 사용됩니다. 이미지 크기가 더 작고 성능상 이점이 있지만, `musl`은
    `glibc`를 기대하는 소프트웨어와 항상 완전히 호환되지는 않습니다.

## DHI 호환성

DHI 이미지는 `glibc` 기반(예: Debian) 변형과 `musl` 기반(예: Alpine) 변형으로 모두 제공됩니다. 호환성이 매우 중요한 엔터프라이즈 애플리케이션과 언어 런타임에는 glibc 기반 DHI 이미지를 사용하는 것이 좋습니다.

## glibc와 musl 중 무엇을 선택해야 하나요?

Docker Hardened Images는 glibc 기반(Debian) 변형과 musl 기반(Alpine) 변형으로 모두 제공되므로, 워크로드에 가장 적합한 것을 선택할 수 있습니다.

다음과 같은 경우에는 Debian 기반(`glibc`) 이미지를 선택하세요.

- 엔터프라이즈 워크로드, 언어 런타임, 독점 소프트웨어와의 폭넓은 호환성이
    필요한 경우
- `glibc`에 의존하는 네이티브 확장이 있는 .NET, Java, Python 같은 생태계를
    사용하는 경우
- 라이브러리 비호환성으로 인한 런타임 오류의 위험을 최소화하려는
    경우

다음과 같은 경우에는 Alpine 기반(`musl`) 이미지를 선택하세요.

- 이미지 크기가 더 작고 공격 표면이 줄어든 최소한의 구성을 원하는
    경우
- 의존성을 알고 있고 테스트를 거친, 사용자 지정되거나 엄격하게 통제되는
    애플리케이션 스택을 빌드하는 경우
- 최대한의 호환성보다 시작 속도와 간결한 배포를 우선하는 경우

잘 모르겠다면 호환성을 보장하기 위해 Debian 기반 이미지로 시작하고, 애플리케이션의 의존성에 확신이 생기면 Alpine을 평가해 보세요.
