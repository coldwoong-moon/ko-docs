<!-- 원문: https://opentelemetry.io/docs/collector/install/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 컬렉터 설치하기

오픈텔레메트리 컬렉터는 다양한 운영 체제와 아키텍처에 배포할 수 있다. 다음 안내는 사용 환경에 맞는 최신 안정 버전의 컬렉터를 다운로드하고 설치하는 방법을 보여 준다.

시작하기 전에 [배포 패턴][deployment patterns], [컴포넌트][components], [구성][configuration]을 포함한 컬렉터의 기본 사항을 이해하고 있어야 한다.

## 소스에서 빌드하기 {#소스에서-빌드하기}

다음 명령을 사용하여 로컬 운영 체제에 맞는 최신 버전의 컬렉터를 빌드할 수 있다.

```sh
git clone https://github.com/open-telemetry/opentelemetry-collector.git
cd opentelemetry-collector
make install-tools
make otelcorecol
```

[deployment patterns]: ../deploy/index.md
[components]: ../components/index.md
[configuration]: ../configuration.md
