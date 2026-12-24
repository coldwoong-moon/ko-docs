<!-- 원문: https://prometheus.io/docs/introduction/first_steps/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Prometheus 첫걸음

Prometheus에 오신 것을 환영합니다! Prometheus는 모니터링 대상 타깃의 메트릭 HTTP 엔드포인트를 스크레이프하여 메트릭을 수집하는 모니터링 플랫폼입니다. 이 가이드에서는 Prometheus를 설치하고 설정하며 첫 리소스를 모니터링하는 방법을 보여 줍니다. Prometheus를 다운로드하고 설치해 실행합니다. 또한 호스트와 서비스의 시계열 데이터를 노출하는 도구인 익스포터도 다운로드하고 설치합니다. 첫 번째 익스포터는 Prometheus 자신으로, 메모리 사용량, 가비지 컬렉션 등에 관한 다양한 호스트 수준 메트릭을 제공합니다.

모니터링이 처음이거나, 직접 해 보기 전에 Prometheus의 아키텍처와 구성 요소를 더 알아보고 싶다면 [개요](overview.md)를 참고하세요.

## Prometheus 다운로드하기

사용하는 플랫폼에 맞는 Prometheus의 [최신 릴리스를 다운로드](https://prometheus.io/download)합니다. 브라우저는 보통 파일을 `Downloads` 폴더에 저장하므로, 다음 명령을 그 폴더에서 실행하세요(예: `cd ~/Downloads`).

아카이브를 압축 해제하기 전에 손상되거나 변조되지 않았는지 확인합니다. SHA256 체크섬을 계산해 [다운로드 페이지](https://prometheus.io/download)에 있는 해당 파일의 체크섬과 비교합니다.

```language-bash
# Linux
sha256sum prometheus-*.tar.gz
# macOS
shasum -a 256 prometheus-*.tar.gz
```

Windows에서는 PowerShell에서 `Get-FileHash prometheus-*.zip -Algorithm SHA256`을 실행합니다. 체크섬이 일치하지 않으면 파일을 삭제하고 다시 다운로드하세요.

Linux나 macOS에서는 아카이브의 압축을 풀고 압축이 풀린 디렉터리로 이동합니다.

```language-bash
tar xvfz prometheus-*.tar.gz
cd prometheus-*/
```

끝의 `/`는 와일드카드가 압축이 풀린 디렉터리에만 일치하게 합니다. 이것이 없으면 `prometheus-*`가 `.tar.gz` 파일에도 일치하여 `cd`가 `too many arguments`(bash)나 `string not in pwd`(zsh)로 실패합니다. 셸이 `no matches found`라고 보고하면 다운로드 파일이 있는 디렉터리에 있지 않은 것입니다.

Prometheus 서버는 `prometheus`(Microsoft Windows에서는 `prometheus.exe`)라는 단일 바이너리입니다. 이 바이너리를 실행하면서 `--help` 플래그를 전달하면 옵션에 관한 도움말을 볼 수 있습니다.

```language-bash
./prometheus --help
usage: prometheus [<flags>]

The Prometheus monitoring server

. . .
```

Windows에서는 PowerShell에서 정확한 파일 이름을 사용해 ZIP의 압축을 풉니다. 예를 들어 아래의 파일 이름을 다운로드한 파일의 이름으로 바꾸세요.

```language-powershell
$archive = 'prometheus-3.16.0.windows-amd64.zip'
Expand-Archive -LiteralPath $archive -DestinationPath .
Set-Location -LiteralPath ([System.IO.Path]::GetFileNameWithoutExtension($archive))
.\prometheus.exe --help
```

!!! note

    macOS에서는 웹 브라우저로 다운로드한 바이너리가 격리됩니다. Prometheus 바이너리는 Apple의 공증을 받지 않았으므로 `prometheus`를 처음 실행하면 macOS가 차단하고, 셸은 프로세스가 강제 종료되었다고 보고합니다(예: `zsh: killed`). 체크섬을 확인한 뒤, **System Settings > Privacy & Security**에서 "prometheus" 옆의 **Allow Anyway**를 클릭하고 명령을 다시 실행하거나, 압축이 풀린 디렉터리 안에서 `xattr -dr com.apple.quarantine .`을 실행하세요. `curl`이나 `wget`으로 다운로드한 파일은 격리되지 않습니다.

Prometheus를 시작하기 전에 설정을 해 보겠습니다.

## Prometheus 설정하기

Prometheus 설정은 [YAML](https://yaml.org/)입니다. 다운로드한 Prometheus에는 `prometheus.yml`이라는 파일에 샘플 설정이 들어 있으며, 여기서 시작하면 좋습니다.

예제 파일을 더 간결하게 만들기 위해 주석 대부분을 제거했습니다(주석은 `#`으로 시작하는 줄입니다).

```language-yaml
global:
  scrape_interval:     15s
  evaluation_interval: 15s

rule_files:
  # - "first.rules"
  # - "second.rules"

scrape_configs:
  - job_name: prometheus
    static_configs:
      - targets: ['localhost:9090']
```

예제 설정 파일에는 `global`, `rule_files`, `scrape_configs`라는 세 개의 설정 블록이 있습니다.

`global` 블록은 Prometheus 서버의 전역 설정을 제어합니다. 여기에는 두 가지 옵션이 있습니다. 첫 번째인 `scrape_interval`은 Prometheus가 타깃을 얼마나 자주 스크레이프할지 제어합니다. 이 값은 개별 타깃에서 재정의할 수 있습니다. 여기서 전역 설정은 15초마다 스크레이프하는 것입니다. `evaluation_interval` 옵션은 Prometheus가 규칙을 얼마나 자주 평가할지 제어합니다. Prometheus는 규칙을 사용해 새 시계열을 만들고 경보를 생성합니다.

`rule_files` 블록은 Prometheus 서버가 불러올 규칙의 위치를 지정합니다. 지금은 규칙이 없습니다.

마지막 블록인 `scrape_configs`는 Prometheus가 모니터링할 리소스를 제어합니다. Prometheus는 자신에 관한 데이터도 HTTP 엔드포인트로 노출하므로 자기 자신의 상태를 스크레이프하고 모니터링할 수 있습니다. 기본 설정에는 `prometheus`라는 작업이 하나 있으며, 이 작업은 Prometheus 서버가 노출하는 시계열 데이터를 스크레이프합니다. 이 작업에는 정적으로 설정된 타깃이 하나 있는데, 바로 `9090` 포트의 `localhost`입니다. Prometheus는 타깃의 `/metrics` 경로에서 메트릭을 사용할 수 있을 것으로 예상합니다. 따라서 이 기본 작업은 다음 URL을 통해 스크레이프합니다: http://localhost:9090/metrics

반환되는 시계열 데이터는 Prometheus 서버의 상태와 성능을 자세히 보여 줍니다.

설정 옵션의 전체 명세는 [설정 문서](../prometheus/configuration/configuration.md)를 참고하세요.

## Prometheus 시작하기

새로 만든 설정 파일로 Prometheus를 시작하려면 Prometheus 바이너리가 있는 디렉터리로 이동하여 다음을 실행합니다.

```language-bash
./prometheus --config.file=prometheus.yml
```

Windows에서는 PowerShell에서 `.\prometheus.exe --config.file=prometheus.yml`을 실행합니다.

Prometheus가 시작될 것입니다. 브라우저에서 http://localhost:9090 으로 이동해 Prometheus 자신에 관한 상태 페이지도 볼 수 있어야 합니다. 자체 HTTP 메트릭 엔드포인트에서 자신에 관한 데이터를 수집하도록 30초 정도 기다리세요.

자체 메트릭 엔드포인트인 http://localhost:9090/metrics 로 이동하여 Prometheus가 자신에 관한 메트릭을 제공하고 있는지도 확인할 수 있습니다.

## 표현식 브라우저 사용하기

Prometheus가 자신에 관해 수집한 데이터를 살펴보겠습니다. Prometheus에 내장된 표현식 브라우저를 사용하려면 http://localhost:9090/query 로 이동하여 "Table" 탭을 선택합니다.

http://localhost:9090/metrics 에서 알 수 있듯이, Prometheus가 자신에 관해 내보내는 메트릭 중 하나는 `promhttp_metric_handler_requests_total`(Prometheus 서버가 처리한 `/metrics` 요청의 총수)입니다. 이것을 표현식 콘솔에 입력해 보세요.

```
promhttp_metric_handler_requests_total
```

그러면 메트릭 이름은 모두 `promhttp_metric_handler_requests_total`이지만 레이블이 서로 다른 여러 시계열이 (각각 기록된 최신 값과 함께) 반환됩니다. 이 레이블들은 서로 다른 요청 상태를 나타냅니다.

HTTP 코드 `200`으로 끝난 요청에만 관심이 있다면 다음 쿼리를 사용해 그 정보를 가져올 수 있습니다.

```
promhttp_metric_handler_requests_total{code="200"}
```

반환된 시계열의 수를 세려면 다음과 같이 작성할 수 있습니다.

```
count(promhttp_metric_handler_requests_total)
```

표현식 언어에 관한 자세한 내용은 [표현식 언어 문서](../prometheus/querying/basics.md)를 참고하세요.

## 그래프 인터페이스 사용하기

표현식을 그래프로 그리려면 http://localhost:9090/query 로 이동하여 "Graph" 탭을 사용합니다.

예를 들어, 자기 자신을 스크레이프하는 Prometheus에서 상태 코드 200을 반환하는 초당 HTTP 요청 비율을 그래프로 그리려면 다음 표현식을 입력합니다.

```
rate(promhttp_metric_handler_requests_total{code="200"}[1m])
```

그래프 범위 매개변수와 다른 설정으로 이것저것 시도해 볼 수 있습니다.

## 다른 타깃 모니터링하기

Prometheus 하나에서만 메트릭을 수집하는 것으로는 Prometheus의 기능을 제대로 보여 줄 수 없습니다. Prometheus가 무엇을 할 수 있는지 더 잘 알 수 있도록 두 번째 타깃인 [node exporter](https://github.com/prometheus/node_exporter)를 추가해 보겠습니다. 이 익스포터는 CPU, 메모리, 디스크 사용량과 같은 다양한 Linux 또는 macOS 호스트 메트릭을 노출합니다.

사용하는 플랫폼에 맞는 node exporter의 [최신 릴리스를 다운로드](https://prometheus.io/download#node_exporter)한 다음, 압축을 풀고 실행합니다.

```language-bash
tar xvfz node_exporter-*.tar.gz
cd node_exporter-*
./node_exporter
```

node exporter는 기본적으로 9100 포트에서 메트릭을 제공합니다. Prometheus가 이를 스크레이프하게 하려면 `prometheus.yml`의 `scrape_configs` 섹션에 두 번째 작업을 추가합니다.

```language-yaml
scrape_configs:
  - job_name: prometheus
    static_configs:
      - targets: ['localhost:9090']
  - job_name: node_exporter
    static_configs:
      - targets: ['localhost:9100']
```

새 설정을 적용하려면 Prometheus를 다시 시작합니다. 약 30초 뒤에는 표현식 브라우저에서 node exporter의 메트릭을 사용할 수 있습니다. 예를 들면 다음과 같습니다.

```
node_memory_MemAvailable_bytes
```

다른 익스포터와 그것이 모니터링하는 대상을 살펴보려면 [익스포터와 통합 문서](../instrumenting/exporters.md)를 참고하세요. [node exporter로 Linux 또는 macOS 호스트 메트릭 모니터링하기](../guides/node-exporter.md) 가이드에서는 node exporter로 호스트를 모니터링하는 방법을 더 깊이 다룹니다.

## 요약

이 가이드에서는 Prometheus를 설치하고, 자기 자신과 node exporter를 모니터링하도록 설정했으며, Prometheus의 표현식 브라우저에서 시계열 데이터를 다루는 기본 사항을 배웠습니다. Prometheus를 계속 배우려면 [개요](overview.md)에서 다음에 살펴볼 내용에 관한 아이디어를 얻으세요.
