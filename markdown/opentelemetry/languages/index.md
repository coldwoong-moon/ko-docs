<!-- 원문: https://opentelemetry.io/docs/languages/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 언어별 API 및 SDK

오픈텔레메트리(OpenTelemetry) 코드 [계측][instrumentation]은 아래
[상태 및 릴리스](#status-and-releases) 표에 나열된 언어에서 지원된다.
[다른 언어](https://opentelemetry.io/docs/languages/other/)의 비공식 구현체도 사용할 수 있다. 이러한
구현체는 [레지스트리](https://opentelemetry.io/ecosystem/registry/)에서 찾을 수 있다.

Go, .NET, PHP, Python, Java, JavaScript에서는
[제로 코드 솔루션](https://opentelemetry.io/docs/zero-code/)을 사용하여 코드를 변경하지 않고
애플리케이션에 계측을 추가할 수 있다.

쿠버네티스를 사용하고 있다면 [쿠버네티스용 오픈텔레메트리 오퍼레이터][otel-op]를
사용하여 애플리케이션에 [이러한 제로 코드 솔루션을 주입][zero-code]할 수 있다.

## 상태 및 릴리스 {#status-and-releases}

오픈텔레메트리의 주요 기능 구성 요소에 대한 현재
[상태](https://opentelemetry.io/docs/specs/otel/versioning-and-stability/)는 다음과 같다.

!!! warning

    API/SDK의 상태와 관계없이, 계측이 [시맨틱 컨벤션 명세][semconv-spec]에서
    [실험적][Experimental]으로 표시된 [시맨틱 컨벤션][semconv]에 의존하는 경우,
    데이터 흐름에 **호환성을 깨뜨리는 변경** 이 발생할 수 있다.

    [semconv]: ../concepts/semantic-conventions.md
    [Experimental]: https://opentelemetry.io/docs/specs/otel/document-status/
    [semconv-spec]: https://opentelemetry.io/docs/specs/semconv/


| 언어 | 트레이스 | 메트릭 | 로그 | 프로파일 |
| --- | --- | --- | --- | --- |
| [C++](cpp/index.md) | [안정](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#stable) | [안정](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#stable) | [안정](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#stable) | - |
| [C#/.NET](https://opentelemetry.io/docs/languages/dotnet/) | [안정](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#stable) | [안정](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#stable) | [안정](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#stable) | - |
| [Erlang/Elixir](https://opentelemetry.io/docs/languages/erlang/) | [안정](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#stable) | [개발 중](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#development) | [개발 중](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#development) | - |
| [Go](go/index.md) | [안정](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#stable) | [안정](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#stable) | [안정](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#stable) | - |
| [Java](https://opentelemetry.io/docs/languages/java/) | [안정](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#stable) | [안정](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#stable) | [안정](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#stable) | [개발 중](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#development) |
| [PHP](https://opentelemetry.io/docs/languages/php/) | [안정](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#stable) | [안정](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#stable) | [안정](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#stable) | - |
| [Python](python/index.md) | [안정](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#stable) | [안정](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#stable) | [개발 중](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#development) | - |
| [Ruby](https://opentelemetry.io/docs/languages/ruby/) | [안정](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#stable) | [개발 중](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#development) | [개발 중](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#development) | - |
| [JavaScript](https://opentelemetry.io/docs/languages/js/) | [안정](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#stable) | [안정](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#stable) | [개발 중](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#development) | - |
| [Rust](https://opentelemetry.io/docs/languages/rust/) | [베타](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#beta) | [안정](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#stable) | [안정](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#stable) | - |
| [Swift](https://opentelemetry.io/docs/languages/swift/) | [안정](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#stable) | [개발 중](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#development) | [개발 중](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#development) | - |
| [Kotlin](https://opentelemetry.io/docs/languages/kotlin/) | [개발 중](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#development) | [개발 중](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#development) | [개발 중](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#development) | - |

## API 참조 문서 {#api-references}

특정 언어로 오픈텔레메트리 API와 SDK를 구현하는 특별 관심 그룹(SIG)은 개발자를
위한 API 참조 문서도 공개한다. 다음 참조 문서를 이용할 수 있다.

- [C++](https://opentelemetry-cpp.readthedocs.io/en/latest/)
- [Erlang/Elixir](https://hexdocs.pm/opentelemetry_api/OpenTelemetry.html)
- [Go](https://pkg.go.dev/go.opentelemetry.io/otel)
- [Java](https://opentelemetry.io/docs/languages/java/api/)
- [PHP](https://open-telemetry.github.io/opentelemetry-php/)
- [Python](https://opentelemetry-python.readthedocs.io/en/latest/#)
- [Ruby](https://www.rubydoc.info/gems/opentelemetry-api)
- [JavaScript](https://open-telemetry.github.io/opentelemetry-js/)
- [Rust](https://docs.rs/opentelemetry)

!!! note

    위 목록의 별칭은 [`/api`](https://opentelemetry.io/api)이다.


[zero-code]: https://opentelemetry.io/docs/platforms/kubernetes/operator/automatic/
[instrumentation]: ../concepts/instrumentation/index.md
[otel-op]: https://opentelemetry.io/docs/platforms/kubernetes/operator/
