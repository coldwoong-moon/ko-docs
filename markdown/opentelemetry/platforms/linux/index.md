<!-- 원문: https://opentelemetry.io/docs/platforms/linux/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# Linux 호스트의 오픈텔레메트리

오픈텔레메트리를 설정하는 방법은 보통 애플리케이션이 실행되는 곳에 따라 달라진다. 오픈텔레메트리 오퍼레이터가 있는 [쿠버네티스](../kubernetes/index.md)나 오픈텔레메트리 Lambda 레이어가 있는 [서비스형 함수(FaaS)](../faas/index.md)처럼 일부 환경은 고도로 자동화되어 있다. 그러나 많은 Java, .NET, Node.js, Python 애플리케이션은 Linux 호스트에서 직접 실행되며, 이러한 애플리케이션을 계측하려면 전통적으로 에이전트를 직접 다운로드하고 환경 변수를 직접 연결해야 했다.

[오픈텔레메트리 패키징 SIG](https://github.com/open-telemetry/opentelemetry-packaging)는 오픈텔레메트리를 호스트 자체의 의존성으로 만드는 **시스템 패키지**를 제공한다. 패키지 하나를 설치하고 애플리케이션을 재시작하면 호스트의 Java, .NET, Node.js, Python 프로세스가 자동으로 계측되어 텔레메트리를 방출하기 시작한다.

## 작동 방식 {#작동-방식}

`opentelemetry` 패키지는 다음에 의존하는 메타패키지이다.

- [오픈텔레메트리 Injector](https://github.com/open-telemetry/opentelemetry-injector). 프로세스가 시작될 때 지원되는 런타임이 알맞은 자동 계측을 로드하도록 동적 링커를 구성한다.
- Java, .NET, Node.js, Python을 위한 언어별 자동 계측 패키지.

설치하고 나면 인젝터는 호스트에서 새로 시작되는, 동적으로 링크된 모든 프로세스에 연결된다. 눈에 보이는 효과는 지원되는 런타임의 프로세스에만 있으며, 이러한 프로세스에는 알맞은 자동 계측을 로드한다. 오픈텔레메트리 SDK가 없는 런타임의 프로세스는 영향을 받지 않는다. 이미 실행 중이던 애플리케이션은 재시작한 후에 계측된다. 기본적으로 텔레메트리는 OTLP를 사용해 `localhost`의 포트 `4317`(gRPC)과 `4318`(HTTP)로 내보내지므로, 일반적으로 로컬 [오픈텔레메트리 컬렉터](../../collector/index.md)를 실행해 이를 수신하고 전달한다. 컬렉터 자체는 [오픈텔레메트리 컬렉터 릴리스](https://github.com/open-telemetry/opentelemetry-collector-releases) 프로젝트가 시스템 패키지로 배포한다. 이를 이 시스템 패키지 저장소에 통합하는 작업은 [opentelemetry-collector-releases#1561](https://github.com/open-telemetry/opentelemetry-collector-releases/issues/1561)에서 추적하고 있다.

패키징 SIG와 OBI SIG는 [오픈텔레메트리 eBPF 계측](../../zero-code/obi/index.md)도 시스템 패키지로 제공해 제로 코드 계측을 Go, Rust, C++ 같은 추가 런타임으로 확장할 계획이다.

## 시작하기 {#시작하기}

- [설치](installation.md): Debian, Ubuntu, Fedora 또는 RHEL과 그 파생 배포판에서 저장소를 추가하고 패키지를 설치한다.
- [구성](configuration.md): 인젝터가 컬렉터나 백엔드를 가리키도록 한다.

## 상태와 제한 사항 {#상태와-제한-사항}

> [오픈텔레메트리 컬렉터](../../collector/index.md)는 아직 기본 메타패키지의 일부가 아니므로 현재는 별도로 설치하고 실행한다.
>
> 패키징 SIG는 최종 사용자의 피드백을 적극적으로 구하고 있다. 패키지를 사용해 보고 [opentelemetry-packaging](https://github.com/open-telemetry/opentelemetry-packaging) 저장소에 이슈를 열어 주기 바란다.

## 더 알아보기 {#더-알아보기}

- 블로그 글: [Linux 호스트에서 명령 하나로 끝내는 오픈텔레메트리 설정](https://opentelemetry.io/blog/2026/packaging-first-repo/)
- [opentelemetry-packaging](https://github.com/open-telemetry/opentelemetry-packaging) 저장소와 주간 SIG 회의.
