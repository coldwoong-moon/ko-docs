<!-- 원문: https://opentelemetry.io/docs/concepts/instrumentation/zero-code/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 제로 코드

[운영자](../../../getting-started/ops.md)로서 소스를 편집하지 않고 하나 이상의 애플리케이션에 옵저버빌리티를 추가하고 싶을 수 있다. 오픈텔레메트리를 사용하면 [코드 기반 계측](../code-based.md)을 위해 오픈텔레메트리 API와 SDK를 사용하지 않고도 서비스에 대한 어느 정도의 옵저버빌리티를 빠르게 확보할 수 있다.

![제로 코드](../../../../../opentelemetry/concepts/instrumentation/zero-code/zero-code.svg)

제로 코드 계측은 보통 에이전트나 에이전트와 비슷한 설치 방식으로 애플리케이션에 오픈텔레메트리 API와 SDK 기능을 추가한다. 구체적인 메커니즘은 언어마다 다를 수 있으며, 바이트코드 조작, 몽키 패치, eBPF 등을 통해 오픈텔레메트리 API와 SDK에 대한 호출을 애플리케이션에 주입한다.

일반적으로 제로 코드 계측은 사용하는 라이브러리에 대한 계측을 추가한다. 즉, 요청과 응답, 데이터베이스 호출, 메시지 큐 호출 등이 계측된다. 하지만 애플리케이션의 코드는 보통 계측되지 않는다. 코드를 계측하려면 [코드 기반 계측](../code-based.md)을 사용해야 한다.

또한 제로 코드 계측을 사용하면 불러올 [계측 라이브러리](../libraries.md)와 [익스포터](../../components.md#exporters)를 구성할 수 있다.

환경 변수와 시스템 속성, 초기화 메서드에 전달하는 인자 같은 언어별 메커니즘으로 제로 코드 계측을 구성할 수 있다. 시작하려면 선택한 옵저버빌리티 백엔드에서 서비스를 식별할 수 있도록 서비스 이름만 구성하면 된다.

다음을 포함한 다른 구성 옵션도 사용할 수 있다.

- 데이터 소스별 구성
- 익스포터 구성
- 전파기 구성
- 리소스 구성

다음 언어에서 자동 계측을 사용할 수 있다.

- [.NET](https://opentelemetry.io/docs/zero-code/dotnet/)
- [Go](https://opentelemetry.io/docs/zero-code/go/)
- [Java](https://opentelemetry.io/docs/zero-code/java/)
- [JavaScript](https://opentelemetry.io/docs/zero-code/js/)
- [PHP](https://opentelemetry.io/docs/zero-code/php/)
- [Python](../../../zero-code/python/index.md)
