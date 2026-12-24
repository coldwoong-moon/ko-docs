<!-- 원문: https://prometheus.io/docs/prometheus/latest/storage/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 저장소

Prometheus에는 디스크 기반의 로컬 시계열 데이터베이스가 포함되어 있으며, 선택적으로 원격 저장소 시스템과도 통합됩니다.

## 로컬 저장소

Prometheus의 로컬 시계열 데이터베이스는 데이터를 효율이 매우 높은 자체 형식으로 로컬 저장소에 저장합니다.

### 디스크 배치

수집된 샘플은 2시간 단위 블록으로 그룹화됩니다. 각 블록은 그 시간 구간의 모든 시계열 샘플이 들어 있는 chunks 하위 디렉터리, 메타데이터 파일, 인덱스 파일(메트릭 이름과 레이블을 chunks 디렉터리의 시계열에 매핑)이 들어 있는 디렉터리로 이루어집니다. chunks 디렉터리의 샘플은 기본적으로 각각 최대 512MB인 하나 이상의 세그먼트 파일로 구성됩니다. API를 통해 시계열을 삭제하면 청크 세그먼트에서 즉시 제거되는 것이 아니라 삭제 기록이 별도의 툼스톤 파일에 저장됩니다.

들어오는 샘플을 위한 현재 블록은 메모리에 유지되며 완전히 영속화되지는 않습니다. 이 블록은 Prometheus 서버가 재시작할 때 재생할 수 있는 미리 쓰기 로그(WAL)로 충돌에 대비해 보호됩니다. 미리 쓰기 로그 파일은 `wal` 디렉터리에 128MB 세그먼트로 저장됩니다. 이 파일에는 아직 컴팩션되지 않은 원시 데이터가 들어 있으므로 일반 블록 파일보다 훨씬 큽니다. Prometheus는 최소 세 개의 미리 쓰기 로그 파일을 유지합니다. 트래픽이 많은 서버는 최소 2시간의 원시 데이터를 보관하기 위해 WAL 파일을 세 개보다 많이 유지할 수 있습니다.

Prometheus 서버의 데이터 디렉터리는 대략 다음과 같습니다.

```
./data
├── 01BKGV7JBM69T2G1BGBGM6KB12
│   └── meta.json
├── 01BKGTZQ1SYQJTR4PB43C8PD98
│   ├── chunks
│   │   └── 000001
│   ├── tombstones
│   ├── index
│   └── meta.json
├── 01BKGTZQ1HHWHV8FBJXW1Y3W0K
│   └── meta.json
├── 01BKGV7JC0RY8A6MACW02A2PJD
│   ├── chunks
│   │   └── 000001
│   ├── tombstones
│   ├── index
│   └── meta.json
├── chunks_head
│   └── 000001
└── wal
    ├── 000000002
    └── checkpoint.00000001
        └── 00000000
```

로컬 저장소의 한계는 클러스터링되거나 복제되지 않는다는 점에 유의하세요. 따라서 드라이브나 노드 장애에 대해 임의로 확장하거나 내구성을 갖출 수 없으며, 다른 단일 노드 데이터베이스처럼 관리해야 합니다. 적절한 아키텍처를 사용하면 로컬 저장소에 수년간의 데이터를 보관할 수 있습니다.

백업에는 [스냅샷](querying/api.md#snapshot)을 권장합니다. 스냅샷 없이 만든 백업은 마지막 TSDB 블록이 생성된 이후 기록된 데이터를 잃을 위험이 있습니다. 블록 생성은 보통 2시간마다 일어나며 최근 3시간의 샘플에 해당합니다. 백업이나 복원 시 WAL 파일(`storage.tsdb.path`의 `chunks_head/`, `wal/`, `wbl/` 디렉터리)을 제외하면, WAL 파일이 포괄하는 시간 범위를 잃는 대신 어떤 경우에도 일관된 백업을 보장할 수 있습니다.

또는 [원격 읽기/쓰기 API](../operating/integrations.md#remote-endpoints-and-storage)를 통해 외부 저장소를 사용할 수 있습니다. 이러한 시스템은 내구성, 성능, 효율성이 크게 다르므로 신중하게 평가해야 합니다.

파일 형식에 대한 자세한 내용은 [TSDB 형식](https://github.com/prometheus/prometheus/blob/v3.17.0/tsdb/docs/format/README.md)을 참고하세요.

### 컴팩션

초기의 2시간 블록은 결국 백그라운드에서 더 긴 블록으로 컴팩션됩니다.

컴팩션은 보존 시간의 최대 10% 또는 31일 중 더 작은 기간에 걸친 데이터가 들어 있는 더 큰 블록을 만듭니다. 원본 블록과 새로 컴팩션된 블록이 디스크에 함께 있어야 하므로, 디스크 크기가 잠시 `storage.tsdb.retention.size`를 넘을 수 있습니다. 초과분은 다음 보존 정리에서 원본 블록이 제거될 때 해제됩니다.

### 운영 측면

Prometheus에는 로컬 저장소를 설정하는 여러 플래그가 있습니다. 가장 중요한 것은 다음과 같습니다.

- `--storage.tsdb.path`: Prometheus가 데이터베이스를 기록하는 위치입니다. 기본값은 `data/`입니다.
- `--storage.tsdb.retention.time`: 저장소에 샘플을 보관하는 기간입니다. 이 플래그와 `storage.tsdb.retention.size`가 모두 설정되지 않으면 보존 시간의 기본값은 `15d`입니다. 지원되는 단위는 y, w, d, h, m, s, ms입니다.
- `--storage.tsdb.retention.size`: 보관할 저장소 블록의 최대 바이트 수입니다. 가장 오래된 데이터가 먼저 제거됩니다. 기본값은 `0`, 즉 비활성화입니다. 지원되는 단위는 B, KB, MB, GB, TB, PB, EB입니다. 예: "512MB". 2의 거듭제곱을 기준으로 하므로 1KB는 1024B입니다. WAL과 mmap된 청크도 전체 크기에 포함되지만, 이 보존을 지키기 위해 삭제되는 것은 영속 블록뿐입니다. 따라서 디스크의 최소 요구 사항은 `wal`(WAL과 체크포인트) 디렉터리와 `chunks_head`(mmap된 헤드 청크) 디렉터리가 함께 차지하는 최대 공간(2시간마다 최고점에 도달)입니다.
- `--storage.tsdb.wal-compression`: 미리 쓰기 로그(WAL)의 압축을 활성화합니다. 데이터에 따라 다르지만 약간의 추가 CPU 부하로 WAL 크기가 절반으로 줄어들 것으로 예상할 수 있습니다. 이 플래그는 2.11.0에서 도입되었고 2.20.0에서 기본적으로 활성화되었습니다. 일단 활성화한 뒤 Prometheus를 2.11.0 미만 버전으로 다운그레이드하려면 WAL을 삭제해야 한다는 점에 유의하세요.

Prometheus는 샘플당 평균 1~2바이트만 저장합니다. 따라서 Prometheus 서버의 용량을 계획하려면 다음의 대략적인 공식을 사용할 수 있습니다.

```
needed_disk_space = retention_time_seconds * ingested_samples_per_second * bytes_per_sample
```

수집되는 샘플의 비율을 낮추려면 스크레이프하는 시계열의 수를 줄이거나(타깃 수를 줄이거나 타깃당 시계열 수를 줄임) 스크레이프 간격을 늘릴 수 있습니다. 그러나 시계열 안에서 샘플이 압축되므로 시계열 수를 줄이는 편이 더 효과적일 가능성이 큽니다.

로컬 저장소가 손상되어 Prometheus가 시작되지 않을 정도라면 저장소 디렉터리를 백업하고 백업에서 손상된 블록 디렉터리를 복원하는 것이 좋습니다. 백업이 없다면 최후의 수단은 손상된 파일을 제거하는 것입니다. 예를 들어 개별 블록 디렉터리나 미리 쓰기 로그(WAL) 파일을 제거해 볼 수 있습니다. 이는 해당 블록이나 WAL이 포괄하는 시간 범위의 데이터를 잃는다는 뜻임에 유의하세요.

!!! caution

    복구할 수 없는 손상이 발생할 수 있으므로 POSIX를 준수하지 않는 파일 시스템은 Prometheus의 로컬 저장소로 지원되지 않습니다. NFS 파일 시스템(AWS의 EFS 포함)은 지원되지 않습니다. NFS가 POSIX를 준수할 수도 있지만 대부분의 구현은 그렇지 않습니다. 신뢰성을 위해 로컬 파일 시스템을 사용할 것을 강력히 권장합니다.

시간 보존 정책과 크기 보존 정책을 모두 지정하면 먼저 트리거되는 쪽이 사용됩니다.

만료된 블록 정리는 백그라운드에서 이루어집니다. 만료된 블록을 제거하는 데 최대 2시간이 걸릴 수 있습니다. 블록은 완전히 만료된 뒤에야 제거됩니다.

### 적절한 보존 크기 정하기

`storage.tsdb.retention.size`를 사용해 크기 제한을 설정한다면, Prometheus에 할당한 저장소에 비추어 이 값의 적절한 크기를 고려해야 합니다. Prometheus에 할당된 저장소가 가득 차기 전에 오래된 항목이 제거되도록 보존 크기를 줄여 여유 공간을 두는 것이 현명합니다.

현재는 보존 크기를 할당된 Prometheus 디스크 공간의 최대 80~85%로 설정하는 것을 권장합니다. 나머지 15~20%의 여유 공간은 진행 중인 컴팩션에 필요한 임시 추가 공간([컴팩션](#compaction) 참고)을 충당합니다. 컴팩션은 이전 블록이 제거되기 전까지 원본 블록과 새로 컴팩션된 블록을 디스크에 동시에 유지합니다.

## 원격 저장소 통합

Prometheus의 로컬 저장소는 단일 노드의 확장성과 내구성으로 제한됩니다. Prometheus 자체에서 클러스터 저장소 문제를 해결하려고 하는 대신, Prometheus는 원격 저장소 시스템과 통합할 수 있는 인터페이스 집합을 제공합니다.

### 개요

Prometheus는 네 가지 방식으로 원격 저장소 시스템과 통합됩니다.

- Prometheus는 수집한 샘플을 [원격 쓰기 형식](https://prometheus.io/docs/specs/remote_write_spec_2_0/)으로 원격 URL에 쓸 수 있습니다.
- Prometheus는 다른 클라이언트로부터 [원격 쓰기 형식](https://prometheus.io/docs/specs/remote_write_spec_2_0/)으로 샘플을 받을 수 있습니다.
- Prometheus는 원격 URL에서 [원격 읽기 형식](https://github.com/prometheus/prometheus/blob/main/prompb/remote.proto#L31)으로 샘플 데이터를 (다시) 읽을 수 있습니다.
- Prometheus는 클라이언트가 요청한 샘플 데이터를 [원격 읽기 형식](https://github.com/prometheus/prometheus/blob/main/prompb/remote.proto#L31)으로 반환할 수 있습니다.

![원격 읽기 및 쓰기 아키텍처](../../../prometheus/img/remote_integrations.png.webp)

원격 읽기 프로토콜과 쓰기 프로토콜은 모두 HTTP를 통한 snappy 압축 프로토콜 버퍼 인코딩을 사용합니다. 읽기 프로토콜은 아직 안정 API로 간주되지 않습니다.

쓰기 프로토콜에는 [1.0 버전의 안정 명세](https://prometheus.io/docs/specs/prw/remote_write_spec/)와 [2.0 버전의 실험적 명세](https://prometheus.io/docs/specs/remote_write_spec_2_0/)가 있으며, Prometheus 서버는 둘 다 지원합니다.

Prometheus를 클라이언트로 하여 원격 저장소 통합을 설정하는 방법에 대한 자세한 내용은 Prometheus 설정 문서의 [원격 쓰기](configuration/configuration.md#remote_write)와 [원격 읽기](configuration/configuration.md#remote_read) 절을 참고하세요.

읽기 경로에서 Prometheus는 원격 쪽에서 레이블 셀렉터 집합과 시간 범위에 대한 원시 시계열 데이터만 가져온다는 점에 유의하세요. 원시 데이터에 대한 모든 PromQL 평가는 여전히 Prometheus 자체에서 이루어집니다. 즉, 필요한 모든 데이터를 먼저 쿼리하는 Prometheus 서버로 로드한 다음 거기서 처리해야 하므로 원격 읽기 쿼리에는 확장성의 한계가 있습니다. 그러나 PromQL의 완전한 분산 평가를 지원하는 것은 당분간 실현하기 어렵다고 판단했습니다.

Prometheus는 두 프로토콜을 모두 제공하기도 합니다. 내장 원격 쓰기 수신기는 `--web.enable-remote-write-receiver` 명령줄 플래그를 설정하여 활성화할 수 있습니다. 활성화하면 원격 쓰기 수신기 엔드포인트는 `/api/v1/write`입니다. 원격 읽기 엔드포인트는 [`/api/v1/read`](querying/remote_read_api.md)에서 사용할 수 있습니다.

### 기존 통합

원격 저장소 시스템과의 기존 통합에 대한 자세한 내용은 [통합 문서](../operating/integrations.md#remote-endpoints-and-storage)를 참고하세요.

## OpenMetrics 형식에서 백필

### 개요

[OpenMetrics](https://openmetrics.io/) 형식의 데이터로 TSDB에 블록을 만들고 싶다면 백필을 사용할 수 있습니다. 그러나 최근 3시간(현재 헤드 블록)의 데이터를 백필하는 것은 안전하지 않다는 점에 주의해야 합니다. 이 시간 범위는 Prometheus가 여전히 변경하고 있는 현재 헤드 블록과 겹칠 수 있기 때문입니다. 백필은 각각 2시간의 메트릭 데이터가 들어 있는 새 TSDB 블록을 만듭니다. 이는 블록 생성에 필요한 메모리를 제한합니다. 2시간 블록을 더 큰 블록으로 컴팩션하는 작업은 나중에 Prometheus 서버 자체가 수행합니다.

전형적인 사용 사례는 다른 모니터링 시스템이나 시계열 데이터베이스에서 Prometheus로 메트릭 데이터를 마이그레이션하는 것입니다. 이를 위해서는 먼저 원본 데이터를 아래에서 설명하는 백필의 입력 형식인 [OpenMetrics](https://openmetrics.io/) 형식으로 변환해야 합니다.

네이티브 히스토그램과 스테일 마커는 OpenMetrics 형식으로 표현할 수 없으므로 이 절차에서 지원되지 않는다는 점에 유의하세요.

### 사용법

백필은 `promtool` 명령줄로 사용할 수 있습니다. `promtool`은 블록을 디렉터리에 씁니다. 기본적으로 이 출력 디렉터리는 ./data/이며, 하위 명령의 선택적 인수로 원하는 출력 디렉터리 이름을 사용해 바꿀 수 있습니다.

```
promtool tsdb create-blocks-from openmetrics <input file> [<output directory>]
```

블록을 만든 뒤 Prometheus의 데이터 디렉터리로 옮깁니다. Prometheus의 기존 블록과 겹치는 부분이 있으면 Prometheus v2.38 이하 버전에서는 `--storage.tsdb.allow-overlapping-blocks` 플래그를 설정해야 합니다. 백필된 데이터에는 Prometheus 서버에 설정된 (시간 또는 크기 기준) 보존이 적용된다는 점에 유의하세요.

#### 더 긴 블록 기간

기본적으로 promtool은 블록에 기본 블록 기간(2h)을 사용합니다. 이 동작이 가장 일반적으로 적용할 수 있고 올바릅니다. 그러나 긴 시간 범위의 데이터를 백필할 때는, 더 빠르게 백필하고 나중에 TSDB가 추가로 컴팩션하는 것을 막기 위해 더 큰 블록 기간 값을 사용하는 것이 유리할 수 있습니다.

`--max-block-duration` 플래그를 사용하면 블록의 최대 기간을 설정할 수 있습니다. 백필 도구는 이보다 크지 않은 적절한 블록 기간을 선택합니다.

`--max-block-duration`을 Prometheus가 일반적으로 컴팩션하는 기간으로 내림하지 않고 그대로 사용하려면 `--allow-incompatible-block-duration`도 설정합니다. 예를 들어 `--max-block-duration=24h --allow-incompatible-block-duration`은 Cortex, Mimir, Thanos 같은 다른 TSDB 시스템이 요구하는 일 단위 블록을 만듭니다.

블록이 크면 대규모 데이터세트를 백필하는 성능이 향상될 수 있지만 단점도 있습니다. 시간 기반 보존 정책은 (잠재적으로 큰) 블록의 샘플 중 단 하나라도 여전히 보존 정책 안에 있으면 블록 전체를 유지해야 합니다. 반대로 크기 기반 보존 정책은 TSDB가 크기 제한을 조금만 넘어도 블록 전체를 제거합니다.

따라서 더 큰 블록 기간을 선택하여 적은 수의 블록으로 백필하는 것은 주의해서 해야 하며, 어떤 프로덕션 인스턴스에도 권장하지 않습니다.

## 기록 규칙 백필

### 개요

새 기록 규칙을 만들면 그에 대한 과거 데이터가 없습니다. 기록 규칙 데이터는 생성 시점부터만 존재합니다. `promtool`을 사용하면 과거 기록 규칙 데이터를 만들 수 있습니다.

### 사용법

모든 옵션을 보려면 `$ promtool tsdb create-blocks-from rules --help`를 사용합니다.

사용 예:

```
$ promtool tsdb create-blocks-from rules \
    --start 1617079873 \
    --end 1617097873 \
    --url http://mypromserver.com:9090 \
    rules.yaml rules2.yaml
```

제공하는 기록 규칙 파일은 일반적인 [Prometheus 규칙 파일](configuration/recording_rules.md)이어야 합니다.

`promtool tsdb create-blocks-from rules` 명령의 출력은 기록 규칙 파일에 있는 모든 규칙의 과거 규칙 데이터가 담긴 블록이 들어 있는 디렉터리입니다. 기본적으로 출력 디렉터리는 `data/`입니다. 이 새 블록 데이터를 사용하려면 블록을 실행 중인 Prometheus 인스턴스의 데이터 디렉터리 `storage.tsdb.path`로 옮겨야 합니다(Prometheus v2.38 이하 버전에서는 `--storage.tsdb.allow-overlapping-blocks` 플래그를 활성화해야 함). 옮긴 뒤에는 다음 컴팩션이 실행될 때 새 블록이 기존 블록과 병합됩니다.

### 제한 사항

- 시작/종료 시간이 겹치게 규칙 백필 도구를 여러 번 실행하면, 실행할 때마다 같은 데이터가 들어 있는 블록이 만들어집니다.
- 기록 규칙 파일의 모든 규칙이 평가됩니다.
- 기록 규칙 파일에 `interval`이 설정되어 있으면 규칙 백필 명령의 `eval-interval` 플래그보다 우선합니다.
- 기록 규칙 파일에 있는 경보는 현재 무시됩니다.
- 같은 그룹의 규칙은 이전 규칙의 결과를 볼 수 없습니다. 즉, 백필 중인 다른 규칙을 참조하는 규칙은 지원되지 않습니다. 우회 방법은 여러 번 백필하면서 의존 대상 데이터를 먼저 만드는 것입니다(그리고 Prometheus API에서 접근할 수 있도록 의존 대상 데이터를 Prometheus 서버 데이터 디렉터리로 옮김).
