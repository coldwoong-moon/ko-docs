<!-- 원문: https://opentelemetry.io/docs/collector/extend/build-from-source/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 소스에서 빌드하기

다음 명령을 사용하여 로컬 운영 체제에 맞는 최신 버전의 컬렉터를 빌드할 수 있다.

```sh
git clone https://github.com/open-telemetry/opentelemetry-collector.git
cd opentelemetry-collector
make install-tools
make otelcorecol
```
