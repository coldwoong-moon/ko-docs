<!-- 원문: https://opentelemetry.io/docs/collector/install/binary/windows/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# Windows에 컬렉터 설치하기

Windows [릴리스][releases]는 MSI 설치 프로그램과 gzip으로 압축된 tarball(`.tar.gz`)로 제공된다.

## MSI 설치 {#msi-설치}

MSI는 컬렉터를 배포판 이름을 딴 Windows 서비스로 설치하며, 표시 이름은 "OpenTelemetry Collector"이다. 또한 배포판 이름으로 애플리케이션 이벤트 로그 소스를 등록한다.

```powershell
msiexec /i "https://github.com/open-telemetry/opentelemetry-collector-releases/releases/download/v0.167.0/otelcol_0.167.0_windows_x64.msi"
```

## 수동 설치 {#수동-설치}

gzip으로 압축된 tarball을 풀려면 다음 명령을 실행한다.

```powershell
Invoke-WebRequest -Uri "https://github.com/open-telemetry/opentelemetry-collector-releases/releases/download/v0.167.0/otelcol_0.167.0_windows_amd64.tar.gz" -OutFile "otelcol_0.167.0_windows_amd64.tar.gz"
tar -xvzf otelcol_0.167.0_windows_amd64.tar.gz
```

모든 컬렉터 릴리스에는 설치하고 실행할 수 있는 실행 파일이 포함되어 있다.

[releases]: https://github.com/open-telemetry/opentelemetry-collector-releases/releases
