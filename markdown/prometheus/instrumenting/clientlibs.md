<!-- 원문: https://prometheus.io/docs/instrumenting/clientlibs/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 클라이언트 라이브러리

서비스를 모니터링하려면 먼저 Prometheus 클라이언트 라이브러리 중 하나를 통해 코드에 계측을 추가해야 합니다. 이 라이브러리들은 Prometheus [메트릭 타입](../concepts/metric_types.md)을 구현합니다.

애플리케이션을 작성한 언어에 맞는 Prometheus 클라이언트 라이브러리를 선택하세요. 이를 통해 애플리케이션 인스턴스의 HTTP 엔드포인트로 내부 메트릭을 정의하고 노출할 수 있습니다.

* [Go](https://github.com/prometheus/client_golang)
* [Java 또는 Scala](https://github.com/prometheus/client_java)
* [Node.js](https://github.com/prometheus/client_js)
* [Python](https://github.com/prometheus/client_python)
* [Ruby](https://github.com/prometheus/client_ruby)
* [Rust](https://github.com/prometheus/client_rust)

비공식 타사 클라이언트 라이브러리:

* [Bash](https://github.com/aecolley/client_bash)
* [C](https://github.com/digitalocean/prometheus-client-c)
* [C++](https://github.com/jupp0r/prometheus-cpp)
* [Common Lisp](https://github.com/deadtrickster/prometheus.cl)
* [Dart](https://github.com/tentaclelabs/prometheus_client)
* [Delphi](https://github.com/marcobreveglieri/prometheus-client-delphi)
* [Elixir](https://github.com/deadtrickster/prometheus.ex)
* [Erlang](https://github.com/deadtrickster/prometheus.erl)
* Haskell: [prometheus-client](https://github.com/fimad/prometheus-haskell)
* Haskell: [prometheus](https://github.com/bitnomial/prometheus)
* [Julia](https://github.com/fredrikekre/Prometheus.jl)
* Nginx용 [Lua](https://github.com/knyar/nginx-lua-prometheus)
* Tarantool용 [Lua](https://github.com/tarantool/metrics)
* [.NET / C#](https://learn.microsoft.com/en-us/dotnet/core/diagnostics/metrics-collection)
* [OCaml](https://github.com/mirage/prometheus)
* [Perl](https://metacpan.org/pod/Net::Prometheus)
* [PHP](https://github.com/promphp/prometheus_client_php)
* [R](https://github.com/cfmack/pRometheus)
* [Swift](https://github.com/swift-server/swift-prometheus)

Prometheus가 인스턴스의 HTTP 엔드포인트를 스크레이프하면 클라이언트 라이브러리는 추적하는 모든 메트릭의 현재 상태를 서버로 보냅니다.

사용하는 언어에 맞는 클라이언트 라이브러리가 없거나 의존성을 피하고 싶다면, 지원되는 [노출 형식](exposition_formats.md) 중 하나를 직접 구현하여 메트릭을 노출할 수도 있습니다.

새 Prometheus 클라이언트 라이브러리를 구현할 때는 [클라이언트 라이브러리 작성 지침](writing_clientlibs.md)을 따르세요. 이 문서는 아직 작성 중이라는 점에 유의하세요. [개발 메일링 리스트](https://groups.google.com/forum/#!forum/prometheus-developers)에 문의하는 것도 고려해 보세요. 라이브러리를 최대한 유용하고 일관되게 만드는 방법에 대해 기꺼이 조언해 드립니다.
