<!-- 원문: https://opentelemetry.io/docs/zero-code/go/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# Go 제로 코드 계측

Go용 제로 코드 계측은 코드를 변경하지 않고도 모든 Go 애플리케이션을 계측하고 널리 쓰이는 많은 라이브러리와 프레임워크에서 텔레메트리 데이터를 수집하는 방법을 제공한다. 오픈텔레메트리는 두 가지 접근 방식을 제공한다.

- [OpenTelemetry eBPF Instrumentation(OBI)](../obi/index.md)은 빌드를 변경하지 않고 eBPF를 사용하여 외부에서 실행 중인 Go 애플리케이션에 연결된다.
- [Go 컴파일 타임 계측](https://opentelemetry.io/docs/zero-code/go/compile-time/)(`otelc`)은 애플리케이션 바이너리를 빌드할 때 계측을 주입한다.

어느 쪽이 환경에 맞는지 결정하려면 [자동 계측 선택하기](https://opentelemetry.io/docs/zero-code/go/choosing-auto-instrumentation/)를 참고한다.

!!! note

    이전의 [OpenTelemetry Go Automatic Instrumentation](https://github.com/open-telemetry/opentelemetry-go-instrumentation) 프로젝트는 OBI에 병합되었으며 더 이상 유지 관리되지 않는다. 이 프로젝트를 사용하고 있다면 [마이그레이션 가이드](https://github.com/open-telemetry/opentelemetry-go-instrumentation/blob/main/MIGRATION.md)에 따라 OBI로 전환한다.
