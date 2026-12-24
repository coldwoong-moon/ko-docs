<!-- 원문: https://docs.docker.com/build/cache/garbage-collection/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 빌드 가비지 컬렉션

[`docker builder prune`](https://docs.docker.com/reference/cli/docker/builder/prune/)이나 [`docker buildx prune`](https://docs.docker.com/reference/cli/docker/buildx/prune/) 명령은 한 번 실행되지만, 가비지 컬렉션(GC)은 주기적으로 실행되며 순서가 있는 정리 정책 목록을 따릅니다. BuildKit 데몬은 캐시 크기가 너무 커지거나 캐시 유효 기간이 만료되면 빌드 캐시를 비웁니다.

대부분의 사용자에게는 기본 GC 동작으로 충분하며 별도의 개입이 필요하지 않습니다. 고급 사용자, 특히 대규모 빌드, 자체 관리형 빌더, 제한된 저장 환경을 다루는 사용자는 워크플로의 요구에 더 잘 맞도록 이 설정을 사용자 지정하면 도움이 될 수 있습니다. 다음 절에서는 GC의 동작 방식을 설명하고 사용자 지정 구성으로 동작을 조정하는 방법을 안내합니다.

## 가비지 컬렉션 정책

GC 정책은 빌드 캐시를 관리하고 정리하는 방식을 결정하는 규칙의 집합을 정의합니다. 이 정책에는 캐시의 경과 시간, 사용 중인 공간의 양, 정리할 캐시 레코드의 유형처럼 캐시 항목을 언제 제거할지에 대한 기준이 포함됩니다.

각 GC 정책은 가장 구체적인 기준부터 차례로 평가되며, 이전 정책으로 충분한 캐시를 확보하지 못하면 더 넓은 규칙으로 넘어갑니다. 이렇게 하면 BuildKit이 캐시 항목의 우선순위를 정해, 시스템의 성능과 가용성을 유지하면서 가장 가치 있는 캐시를 보존할 수 있습니다.

예를 들어 다음과 같은 GC 정책이 있다고 합시다.

1. 지난 48시간 동안 사용되지 않은 "오래된" 캐시 레코드를 찾아, "오래된" 캐시가 최대 5GB만 남을 때까지 레코드를 삭제합니다.
2. 빌드 캐시 크기가 10GB를 넘으면 전체 캐시 크기가 10GB 이하가 될 때까지 레코드를 삭제합니다.

첫 번째 규칙은 더 구체적이며, 오래된 캐시 레코드를 우선하고 가치가 낮은 유형의 캐시에 더 낮은 한도를 설정합니다. 두 번째 규칙은 모든 유형의 캐시 레코드에 적용되는 더 높은 하드 한도를 부과합니다. 이 정책에서 11GB의 빌드 캐시가 있고 그 구성이 다음과 같다고 합시다.

- 7GB는 "오래된" 캐시입니다.
- 4GB는 더 가치 있는 다른 캐시입니다.

GC를 실행하면 첫 번째 정책에 따라 오래된 캐시 2GB를 삭제해 전체 캐시가 9GB 남으므로, 두 번째 정책은 캐시를 더 비울 필요가 없습니다.

기본 GC 정책은 (대략) 다음과 같습니다.

1. 로컬 디렉터리나 원격 Git 저장소의 빌드 컨텍스트, 캐시 마운트처럼 다시 생성할 수 있는 캐시가 48시간 넘게 사용되지 않았으면 제거합니다.
2. 빌드에서 60일 넘게 사용되지 않은 캐시를 제거합니다.
3. 빌드 캐시 크기 한도를 초과하는 공유되지 않은 캐시를 제거합니다. 공유되지 않은 캐시 레코드는 (보통 이미지 레이어로서) 다른 자원이 사용하지 않는 레이어 blob을 말합니다.
4. 빌드 캐시 크기 한도를 초과하는 모든 빌드 캐시를 제거합니다.

정확한 알고리즘과 정책을 구성하는 방법은 사용하는 빌더의 종류에 따라 조금씩 다릅니다. 자세한 내용은 [구성](#configuration)을 참고하세요.

## 구성

!!! note "Note"

    기본 가비지 컬렉션 동작에 만족하고 설정을 세밀하게 조정할 필요가 없다면 이 절을 건너뛰어도 됩니다. 기본 구성은 대부분의 사용 사례에 잘 맞으며 추가 설정이 필요 없습니다.

사용하는 [빌드 드라이버](../builders/drivers/index.md)의 유형에 따라 빌더의 GC 설정을 바꾸는 데 사용하는 구성 파일이 다릅니다.

- Docker Engine의 기본 빌더(`docker` 드라이버)를 사용한다면 [Docker 데몬 구성 파일](#docker-daemon-configuration-file)을 사용합니다.
- 사용자 지정 빌더를 사용한다면 [BuildKit 구성 파일](#buildkit-configuration-file)을 사용합니다.

### Docker 데몬 구성 파일

기본 [`docker` 드라이버](../builders/drivers/docker.md)를 사용한다면 GC는 [`daemon.json` 구성 파일](https://docs.docker.com/reference/cli/dockerd/#daemon-configuration-file)에서 구성하고, Docker Desktop을 사용한다면 [**Settings > Docker Engine**](https://docs.docker.com/desktop/settings-and-maintenance/settings/)에서 구성합니다.

다음 조각은 Docker Desktop 사용자를 위한 `docker` 드라이버의 기본 빌더 구성을 보여 줍니다.

```json
{
  "builder": {
    "gc": {
      "defaultKeepStorage": "20GB",
      "enabled": true
    }
  }
}
```

`defaultKeepStorage` 옵션은 빌드 캐시의 크기 한도를 구성하며, 이는 GC 정책에 영향을 줍니다. `docker` 드라이버의 기본 정책은 다음과 같이 동작합니다.

1. 48시간보다 오래되고 사용되지 않은 임시 빌드 캐시가 `defaultKeepStorage`의 13.8%, 또는 최소 512MB를 초과하면 제거합니다.
2. 60일보다 오래되고 사용되지 않은 빌드 캐시를 제거합니다.
3. `defaultKeepStorage` 한도를 초과하는 공유되지 않은 빌드 캐시를 제거합니다.
4. `defaultKeepStorage` 한도를 초과하는 모든 빌드 캐시를 제거합니다.

Docker Desktop의 `defaultKeepStorage` 기본값이 20GB이므로 기본 GC 정책은 다음과 같이 해석됩니다.

```json
{
  "builder": {
    "gc": {
      "enabled": true,
      "policy": [
        {
          "reservedSpace": "2.764GB",
          "keepDuration": "48h",
          "filter": [
            "type=source.local,type=exec.cachemount,type=source.git.checkout"
          ]
        },
        { "reservedSpace": "20GB", "keepDuration": ["1440h"] },
        { "reservedSpace": "20GB" },
        { "reservedSpace": "20GB", "all": true }
      ]
    }
  }
}
```

`docker` 드라이버의 빌드 캐시 구성을 조정하는 가장 쉬운 방법은 `defaultKeepStorage` 옵션을 조정하는 것입니다.

- GC가 너무 공격적이라고 느껴지면 한도를 늘립니다.
- 공간을 아껴야 하면 한도를 줄입니다.

#### Docker 데몬 구성 파일의 사용자 지정 GC 정책

더 세밀하게 제어해야 한다면 직접 GC 정책을 정의할 수 있습니다. 다음 예는 아래 정책으로 더 보수적인 GC 구성을 정의합니다.

1. 빌드 캐시가 50GB를 초과하면 1440시간, 즉 60일보다 오래되고 사용되지 않은 캐시 항목을 제거합니다.
2. 빌드 캐시가 50GB를 초과하면 공유되지 않은 캐시 항목을 제거합니다.
3. 빌드 캐시가 100GB를 초과하면 모든 캐시 항목을 제거합니다.

```json
{
  "builder": {
    "gc": {
      "enabled": true,
      "policy": [
        { "reservedSpace": "50GB", "keepDuration": ["1440h"] },
        { "reservedSpace": "50GB" },
        { "reservedSpace": "100GB", "all": true }
      ]
    }
  }
}
```

!!! note "Note"

    Docker 데몬 구성 파일에서는 GC 필터의 "같음" 연산자를 `=` 하나로 나타내지만, BuildKit의 구성 파일에서는 `==`를 사용합니다.

    | `daemon.json`       | `buildkitd.toml`     |
    | ------------------- | -------------------- |
    | `type=source.local` | `type==source.local` |
    | `private=true`      | `private==true`      |
    | `shared=true`       | `shared==true`       |

    사용 가능한 GC 필터에 대한 정보는 [prune 필터](https://docs.docker.com/reference/cli/docker/buildx/prune/#filter)를 참고하세요. `daemon.json`의 GC 구성은 `mutable`과 `immutable`을 제외한 모든 필터를 지원합니다.

### BuildKit 구성 파일

`docker`가 아닌 빌드 드라이버의 경우 GC는 [`buildkitd.toml`](../buildkit/toml-configuration.md) 구성 파일로 구성합니다. 이 파일은 BuildKit이 캐시에 사용할 디스크 공간의 임계값을 조정하는 다음과 같은 상위 수준 구성 옵션을 사용합니다.

| 옵션 | 설명 | 기본값 |
| --- | --- | --- |
| `reservedSpace` | BuildKit이 캐시에 할당할 수 있는 최소 디스크 공간입니다. 이 임계값보다 적은 사용량은 가비지 컬렉션에서 회수되지 않습니다. | 전체 디스크 공간의 10% 또는 10GB(둘 중 더 작은 값) |
| `maxUsedSpace` | BuildKit이 사용할 수 있는 최대 디스크 공간입니다. 이 임계값을 넘는 사용량은 가비지 컬렉션에서 회수됩니다. | 전체 디스크 공간의 60% 또는 100GB(둘 중 더 작은 값) |
| `minFreeSpace` | 비워 두어야 하는 디스크 공간입니다. | 20GB |

이 옵션은 바이트 수, 단위 문자열(예: `512MB`), 전체 디스크 크기의 백분율로 설정할 수 있습니다. 이 옵션을 바꾸면 BuildKit 작업자가 사용하는 기본 GC 정책에 영향을 줍니다. 기본 임계값에서 GC 정책은 다음과 같이 해석됩니다.

```toml
# Global defaults
[worker.oci]
  gc = true
  reservedSpace = "10GB"
  maxUsedSpace = "100GB"
  minFreeSpace = "20%"

# Policy 1
[[worker.oci.gcpolicy]]
  filters = [ "type==source.local", "type==exec.cachemount", "type==source.git.checkout" ]
  keepDuration = "48h"
  maxUsedSpace = "512MB"

# Policy 2
[[worker.oci.gcpolicy]]
  keepDuration = "1440h" # 60 days
  reservedSpace = "10GB"
  maxUsedSpace = "100GB"

# Policy 3
[[worker.oci.gcpolicy]]
  reservedSpace = "10GB"
  maxUsedSpace = "100GB"

# Policy 4
[[worker.oci.gcpolicy]]
  all = true
  reservedSpace = "10GB"
  maxUsedSpace = "100GB"
```

실질적으로는 다음을 의미합니다.

- 정책 1: 빌드 캐시가 512MB를 초과하면 BuildKit은 지난 48시간 동안 사용되지 않은 로컬 빌드 컨텍스트, 원격 Git 컨텍스트, 캐시 마운트의 캐시 레코드를 제거합니다.
- 정책 2: 디스크 사용량이 100GB를 초과하면 60일보다 오래된 공유되지 않은 빌드 캐시를 제거하되, 캐시용으로 최소 10GB의 디스크 공간을 확보해 둡니다.
- 정책 3: 디스크 사용량이 100GB를 초과하면 공유되지 않은 모든 캐시를 제거하되, 캐시용으로 최소 10GB의 디스크 공간을 확보해 둡니다.
- 정책 4: 디스크 사용량이 100GB를 초과하면 공유 레코드와 내부 레코드를 포함해 모든 캐시를 제거하되, 캐시용으로 최소 10GB의 디스크 공간을 확보해 둡니다.

`reservedSpace`는 빌드 캐시 크기의 하한을 정의하는 데 가장 높은 우선순위를 가집니다. `maxUsedSpace`나 `minFreeSpace`가 더 낮은 값을 정의하더라도 최소 캐시 크기는 절대로 `reservedSpace` 아래로 내려가지 않습니다.

`reservedSpace`와 `maxUsedSpace`가 둘 다 설정되어 있으면 GC를 실행한 뒤의 캐시 크기는 두 임계값 사이가 됩니다. 예를 들어 `reservedSpace`가 10GB, `maxUsedSpace`가 20GB로 설정되어 있으면 GC 실행 뒤의 캐시 양은 20GB보다 적지만 최소 10GB입니다.

완전한 사용자 지정 GC 정책을 정의할 수도 있습니다. 사용자 지정 정책에서는 필터도 정의할 수 있어, 특정 정책이 정리할 수 있는 캐시 항목의 유형을 정확히 지정할 수 있습니다.

#### BuildKit의 사용자 지정 GC 정책

사용자 지정 GC 정책을 사용하면 BuildKit이 캐시를 관리하는 방식을 세밀하게 조정하고 캐시 유형, 기간, 디스크 공간 임계값 같은 기준에 따라 캐시 보존을 완전히 제어할 수 있습니다. 캐시 임계값과 캐시 레코드의 우선순위를 완전히 제어해야 한다면 사용자 지정 GC 정책을 정의하는 것이 좋습니다.

사용자 지정 GC 정책을 정의하려면 `buildkitd.toml`에서 `[[worker.oci.gcpolicy]]` 구성 블록을 사용합니다. 각 정책은 그 정책에 사용할 임계값을 정의합니다. 사용자 지정 정책을 사용하면 `reservedSpace`, `maxUsedSpace`, `minFreeSpace`의 전역 값은 적용되지 않습니다.

다음은 구성 예입니다.

```toml
# Custom GC Policy 1: Remove unused local contexts older than 24 hours
[[worker.oci.gcpolicy]]
  filters = ["type==source.local"]
  keepDuration = "24h"
  reservedSpace = "5GB"
  maxUsedSpace = "50GB"

# Custom GC Policy 2: Remove remote Git contexts older than 30 days
[[worker.oci.gcpolicy]]
  filters = ["type==source.git.checkout"]
  keepDuration = "720h"
  reservedSpace = "5GB"
  maxUsedSpace = "30GB"

# Custom GC Policy 3: Aggressively clean all cache if disk usage exceeds 90GB
[[worker.oci.gcpolicy]]
  all = true
  reservedSpace = "5GB"
  maxUsedSpace = "90GB"
```

GC 정책을 정의할 때는 `reservedSpace`, `maxUsedSpace`, `minFreeSpace` 임계값 외에 두 가지 구성 옵션이 더 있습니다.

- `all`: 기본적으로 BuildKit은 GC 중에 일부 캐시 레코드를 정리 대상에서 제외합니다. 이 옵션을 `true`로 설정하면 모든 캐시 레코드를 정리할 수 있습니다.
- `filters`: 필터를 사용하면 GC 정책이 정리할 수 있는 캐시 레코드의 특정 유형을 지정할 수 있습니다.

사용 가능한 GC 필터에 대한 정보는 [buildx prune 필터](https://docs.docker.com/reference/cli/docker/buildx/prune/#filter)를 참고하세요.
