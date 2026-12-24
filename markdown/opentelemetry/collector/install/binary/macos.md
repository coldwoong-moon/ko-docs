<!-- 원문: https://opentelemetry.io/docs/collector/install/binary/macos/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# macOS에 컬렉터 설치하기

Intel 및 ARM 시스템용 macOS [릴리스][releases]가 제공된다. 릴리스는 gzip으로 압축된 tarball(`.tar.gz`)로 패키징되어 있다. 압축을 풀려면 다음 명령을 실행한다.

=== "Intel"

    ```sh
    curl --proto '=https' --tlsv1.2 -fOL https://github.com/open-telemetry/opentelemetry-collector-releases/releases/download/v0.167.0/otelcol_0.167.0_darwin_amd64.tar.gz
    tar -xvf otelcol_0.167.0_darwin_amd64.tar.gz
    ```

=== "ARM"

    ```sh
    curl --proto '=https' --tlsv1.2 -fOL https://github.com/open-telemetry/opentelemetry-collector-releases/releases/download/v0.167.0/otelcol_0.167.0_darwin_arm64.tar.gz
    tar -xvf otelcol_0.167.0_darwin_arm64.tar.gz
    ```


모든 컬렉터 릴리스에는 압축을 풀어 실행할 수 있는 실행 파일이 포함되어 있다.

[releases]: https://github.com/open-telemetry/opentelemetry-collector-releases/releases
