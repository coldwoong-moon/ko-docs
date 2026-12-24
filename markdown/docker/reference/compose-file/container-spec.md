<!-- 원문: https://docs.docker.com/reference/compose-file/container-spec/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 컨테이너 명세

서비스, 작업, 초기화 컨테이너는 많은 속성을 공유합니다. 각 속성은 다음 페이지 가운데 한 곳에 한 번만 문서화되어 있습니다.

| 페이지 | 서비스 | 작업 | `pre_start` 초기화 컨테이너 |
| ---- | :------: | :--: | :-------------------------: |
| [컨테이너 명세](#) | ✓ | ✓ | ✓ |
| [워크로드 명세](workload-spec.md) | ✓ | ✓ | |
| [서비스](services.md) | ✓ | | |
| [작업](jobs.md) | | ✓ | |

- 컨테이너 명세는 `image`, `command`, `environment` 같은 단일 컨테이너의 속성을 다룹니다.
- 워크로드 명세는 Compose가 서비스나 작업일 수 있는 워크로드를 빌드하고, 노출하고, 상태를 확인하는 방법과 특정 실행에 포함되는지 여부를 다룹니다. `build`, `ports`, `healthcheck`, `profiles` 같은 속성을 사용합니다.

일부 속성은 공유되지만 서비스와 작업에서 다르게 동작합니다. [`depends_on`](workload-spec.md#depends_on)과 [`extends`](workload-spec.md#extends)가 그렇습니다. 워크로드 명세에서 각각의 차이를 설명합니다.

## 속성

### `annotations`

`annotations`는 컨테이너의 애너테이션을 정의합니다. `annotations`에는 배열이나 맵을 사용할 수 있습니다.

```yml
annotations:
  com.example.foo: bar
```

```yml
annotations:
  - com.example.foo=bar
```

### `blkio_config`

`blkio_config`는 서비스의 블록 I/O 제한을 설정하는 구성 옵션 집합을 정의합니다.

```yml
services:
  foo:
    image: busybox
    blkio_config:
       weight: 300
       weight_device:
         - path: /dev/sda
           weight: 400
       device_read_bps:
         - path: /dev/sdb
           rate: '12mb'
       device_read_iops:
         - path: /dev/sdb
           rate: 120
       device_write_bps:
         - path: /dev/sdb
           rate: '1024k'
       device_write_iops:
         - path: /dev/sdb
           rate: 30
```

#### `device_read_bps`, `device_write_bps`

특정 장치의 읽기/쓰기 작업에 대한 제한을 초당 바이트로 설정합니다. 목록의 각 항목에는 두 개의 키가 있어야 합니다.

- `path`: 영향을 받는 장치의 심볼릭 경로를 정의합니다.
- `rate`: 바이트 수를 나타내는 정수 값이나 바이트 값을 표현하는 문자열입니다.

#### `device_read_iops`, `device_write_iops`

특정 장치의 읽기/쓰기 작업에 대한 제한을 초당 작업 수로 설정합니다. 목록의 각 항목에는 두 개의 키가 있어야 합니다.

- `path`: 영향을 받는 장치의 심볼릭 경로를 정의합니다.
- `rate`: 허용되는 초당 작업 수를 나타내는 정수 값입니다.

#### `weight`

다른 서비스와 비교해 서비스에 할당되는 대역폭의 비율을 수정합니다. 10에서 1000 사이의 정수 값을 받으며 기본값은 500입니다.

#### `weight_device`

장치별로 대역폭 할당을 세밀하게 조정합니다. 목록의 각 항목에는 두 개의 키가 있어야 합니다.

- `path`: 영향을 받는 장치의 심볼릭 경로를 정의합니다.
- `weight`: 10에서 1000 사이의 정수 값입니다.

### `cpu_count`

`cpu_count`는 서비스 컨테이너가 사용할 수 있는 CPU 수를 정의합니다.

### `cpu_percent`

`cpu_percent`는 사용할 수 있는 CPU 가운데 쓸 수 있는 비율을 정의합니다.

### `cpu_shares`

`cpu_shares`는 다른 컨테이너와 비교한 서비스 컨테이너의 상대적인 CPU 가중치를 정수 값으로 정의합니다.

### `cpu_period`

`cpu_period`는 플랫폼이 Linux 커널을 기반으로 할 때 CPU CFS(Completely Fair Scheduler) 주기를 구성합니다.

### `cpu_quota`

`cpu_quota`는 플랫폼이 Linux 커널을 기반으로 할 때 CPU CFS(Completely Fair Scheduler) 할당량을 구성합니다.

### `cpu_rt_runtime`

`cpu_rt_runtime`은 실시간 스케줄러를 지원하는 플랫폼의 CPU 할당 매개변수를 구성합니다. 마이크로초 단위의 정수 값이나 [기간](extension.md#specifying-durations)일 수 있습니다.

```yml
 cpu_rt_runtime: '400ms'
 cpu_rt_runtime: '95000'
```

### `cpu_rt_period`

`cpu_rt_period`는 실시간 스케줄러를 지원하는 플랫폼의 CPU 할당 매개변수를 구성합니다. 마이크로초 단위의 정수 값이나 [기간](extension.md#specifying-durations)일 수 있습니다.

```yml
 cpu_rt_period: '1400us'
 cpu_rt_period: '11000'
```

### `cpus`

`cpus`는 서비스 컨테이너에 할당할 (가상일 수 있는) CPU의 수를 정의합니다. 소수로 지정합니다. `0.000`은 제한이 없음을 뜻합니다.

설정하는 경우 `cpus`는 [Deploy 명세](deploy.md#cpus)의 `cpus` 속성과 일치해야 합니다.

### `cpuset`

`cpuset`은 실행을 허용할 명시적인 CPU를 정의합니다. 범위 `0-3`이나 목록 `0,1`일 수 있습니다.

### `cap_add`

`cap_add`는 추가 컨테이너 [권한(capability)](https://man7.org/linux/man-pages/man7/capabilities.7.html)을 문자열로 지정합니다.

```yaml
cap_add:
  - ALL
```

### `cap_drop`

`cap_drop`은 제거할 컨테이너 [권한(capability)](https://man7.org/linux/man-pages/man7/capabilities.7.html)을 문자열로 지정합니다.

```yaml
cap_drop:
  - NET_ADMIN
  - SYS_ADMIN
```

### `cgroup`

`cgroup`은 참여할 cgroup 네임스페이스를 지정합니다. 설정하지 않으면 지원되는 경우 어떤 cgroup 네임스페이스를 사용할지 컨테이너 런타임이 결정합니다.

- `host`: 컨테이너 런타임의 cgroup 네임스페이스에서 컨테이너를 실행합니다.
- `private`: 자체 비공개 cgroup 네임스페이스에서 컨테이너를 실행합니다.

### `cgroup_parent`

`cgroup_parent`는 컨테이너의 선택적 상위 [cgroup](https://man7.org/linux/man-pages/man7/cgroups.7.html)을 지정합니다.

```yaml
cgroup_parent: m-executor-abcd
```

### `command`

`command`는 Dockerfile의 `CMD`처럼 컨테이너 이미지가 선언한 기본 명령을 재정의합니다.

```yaml
command: bundle exec thin -p 3000
```

값이 `null`이면 이미지의 기본 명령을 사용합니다.

값이 `[]`(빈 목록)이나 `''`(빈 문자열)이면 이미지가 선언한 기본 명령을 무시합니다. 다시 말해 비어 있도록 재정의합니다.

!!! note "Note"

    Dockerfile의 `CMD` 지시어와 달리 `command` 필드는 이미지에 정의된 [`SHELL`](../dockerfile.md#shell-form) 지시어의 컨텍스트 안에서 자동으로 실행되지 않습니다. `command`가 환경 변수 확장 같은 셸별 기능에 의존한다면 셸 안에서 명시적으로 실행해야 합니다. 예를 들면 다음과 같습니다.

    ```yaml
    command: /bin/sh -c 'echo "hello $$HOSTNAME"'
    ```

값은 [Dockerfile](../dockerfile.md#exec-form)이 사용하는 [exec 형식 문법](../dockerfile.md#exec-form)과 비슷한 목록일 수도 있습니다.

### `configs`

`configs`를 사용하면 서비스가 Docker 이미지를 다시 빌드할 필요 없이 동작을 조정할 수 있습니다. 서비스는 `configs` 속성으로 명시적으로 권한을 부여받은 경우에만 configs에 접근할 수 있습니다. 두 가지 문법 변형을 지원합니다.

`config`가 플랫폼에 존재하지 않거나 Compose 파일의 [`configs` 최상위 요소](configs.md)에 정의되어 있지 않으면 Compose가 오류를 보고합니다.

configs에는 짧은 문법과 긴 문법의 두 가지 문법이 정의되어 있습니다.

서비스에 여러 configs에 대한 접근 권한을 부여할 수 있으며 긴 문법과 짧은 문법을 섞어 사용할 수 있습니다.

#### 짧은 문법

짧은 문법 변형은 config 이름만 지정합니다. 이렇게 하면 컨테이너에 config에 대한 접근 권한이 부여되고 서비스 컨테이너의 파일 시스템에 파일로 마운트됩니다. 컨테이너 안의 마운트 지점 위치는 기본적으로 Linux 컨테이너에서는 `/<config_name>`, Windows 컨테이너에서는 `C:\<config-name>`입니다.

다음 예는 짧은 문법을 사용해 `redis` 서비스에 `my_config`와 `my_other_config` configs에 대한 접근 권한을 부여합니다. `my_config`의 값은 `./my_config.txt` 파일의 내용으로 설정되고, `my_other_config`는 외부 자원으로 정의됩니다. 즉 플랫폼에 이미 정의되어 있다는 뜻입니다. 외부 config가 존재하지 않으면 배포가 실패합니다.

```yml
services:
  redis:
    image: redis:latest
    configs:
      - my_config
      - my_other_config
configs:
  my_config:
    file: ./my_config.txt
  my_other_config:
    external: true
```

#### 긴 문법

긴 문법을 사용하면 서비스의 태스크 컨테이너 안에 config를 만드는 방식을 더 세밀하게 제어할 수 있습니다.

- `source`: 플랫폼에 있는 config의 이름입니다.
- `target`: 서비스의 태스크 컨테이너에 마운트할 파일의 경로와 이름입니다. 지정하지 않으면 기본값은 `/<source>`입니다.
- `uid`와 `gid`: 서비스의 태스크 컨테이너 안에서 마운트된 config 파일을 소유하는 숫자 uid 또는 gid입니다.
- `mode`: 서비스의 태스크 컨테이너 안에 마운트되는 파일의 [권한](https://wintelguy.com/permissions-calc.pl)이며 8진수 표기법으로 지정합니다. 기본값은 누구나 읽을 수 있는 권한(`0444`)입니다. 쓰기 비트는 무시되어야 합니다. 실행 비트는 설정할 수 있습니다.

다음 예는 컨테이너 안에서 `my_config`의 이름을 `redis_config`로 설정하고, 모드를 `0440`(그룹 읽기 가능)으로 설정하고, 사용자와 그룹을 `103`으로 설정합니다. `redis` 서비스는 `my_other_config` config에 접근할 수 없습니다.

```yml
services:
  redis:
    image: redis:latest
    configs:
      - source: my_config
        target: /redis_config
        uid: "103"
        gid: "103"
        mode: 0440
configs:
  my_config:
    external: true
  my_other_config:
    external: true
```

### `credential_spec`

`credential_spec`은 관리형 서비스 계정의 자격 증명 명세를 구성합니다.

Windows 컨테이너를 사용하는 서비스가 있으면 `credential_spec`에 `file:`과 `registry:` 프로토콜을 사용할 수 있습니다. Compose는 사용자 지정 사용 사례를 위한 추가 프로토콜도 지원합니다.

`credential_spec`은 `file://<filename>`이나 `registry://<value-name>` 형식이어야 합니다.

```yml
credential_spec:
  file: my-credential-spec.json
```

`registry:`를 사용하면 데몬 호스트의 Windows 레지스트리에서 자격 증명 명세를 읽습니다. 지정한 이름의 레지스트리 값은 다음 위치에 있어야 합니다.

```bash
HKLM\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Virtualization\Containers\CredentialSpecs
```

다음 예는 레지스트리의 `my-credential-spec`이라는 값에서 자격 증명 명세를 로드합니다.

```yml
credential_spec:
  registry: my-credential-spec
```

#### gMSA 구성 예

서비스의 gMSA 자격 증명 명세를 구성할 때는 다음 예와 같이 `config`로 자격 증명 명세를 지정하기만 하면 됩니다.

```yml
services:
  myservice:
    image: myimage:latest
    credential_spec:
      config: my_credential_spec

configs:
  my_credentials_spec:
    file: ./my-credential-spec.json
```

### `device_cgroup_rules`

`device_cgroup_rules`는 이 컨테이너의 장치 cgroup 규칙 목록을 정의합니다. 형식은 Linux 커널이 [Control Groups Device Whitelist Controller](https://www.kernel.org/doc/html/latest/admin-guide/cgroup-v1/devices.html)에 지정한 형식과 같습니다.

```yml
device_cgroup_rules:
  - 'c 1:3 mr'
  - 'a 7:* rmw'
```

### `devices`

`devices`는 만들어지는 컨테이너의 장치 매핑 목록을 `HOST_PATH:CONTAINER_PATH[:CGROUP_PERMISSIONS]` 형식으로 정의합니다.

```yml
devices:
  - "/dev/ttyUSB0:/dev/ttyUSB0"
  - "/dev/sda:/dev/xvda:rwm"
```

`devices`는 컨테이너 런타임이 장치를 선택하게 하는 [CDI](https://github.com/cncf-tags/container-device-interface) 문법도 사용할 수 있습니다.

```yml
devices:
  - "vendor1.com/device=gpu"
```

### `dns`

`dns`는 컨테이너 네트워크 인터페이스 구성에 설정할 사용자 지정 DNS 서버를 정의합니다. 단일 값이나 목록일 수 있습니다.

```yml
dns: 8.8.8.8
```

```yml
dns:
  - 8.8.8.8
  - 9.9.9.9
```

### `dns_opt`

`dns_opt`는 컨테이너의 DNS 리졸버(Linux의 `/etc/resolv.conf` 파일)에 전달할 사용자 지정 DNS 옵션을 나열합니다.

```yml
dns_opt:
  - use-vc
  - no-tld-query
```

### `dns_search`

`dns_search`는 컨테이너 네트워크 인터페이스 구성에 설정할 사용자 지정 DNS 검색 도메인을 정의합니다. 단일 값이나 목록일 수 있습니다.

```yml
dns_search: example.com
```

```yml
dns_search:
  - dc1.example.com
  - dc2.example.com
```

### `domainname`

`domainname`은 서비스 컨테이너에 사용할 사용자 지정 도메인 이름을 선언합니다. 유효한 RFC 1123 호스트 이름이어야 합니다.

### `driver_opts`

`driver_opts`는 드라이버에 전달할 옵션 목록을 키-값 쌍으로 지정합니다. 이 옵션은 드라이버에 따라 다릅니다.

```yml
services:
  app:
    networks:
      app_net:
        driver_opts:
          com.docker.network.bridge.host_binding_ipv4: "127.0.0.1"
```

자세한 내용은 [네트워크 드라이버 문서](../../engine/network/index.md)를 참고하세요.

### `entrypoint`

`entrypoint`는 서비스 컨테이너의 기본 진입점을 선언합니다. 서비스의 Dockerfile에 있는 `ENTRYPOINT` 지시어를 재정의합니다.

`entrypoint`가 null이 아니면 Compose는 Dockerfile의 `CMD` 지시어 같은 이미지의 기본 명령을 무시합니다.

진입점 프로세스가 실행할 기본 명령을 설정하거나 재정의하려면 [`command`](#command)도 참고하세요.

짧은 형식에서는 값을 문자열로 정의할 수 있습니다.

```yml
entrypoint: /code/entrypoint.sh
```

또는 값을 [Dockerfile](../dockerfile.md#cmd)과 비슷한 방식의 목록으로 지정할 수도 있습니다.

```yml
entrypoint:
  - php
  - -d
  - zend_extension=/usr/local/lib/php/extensions/no-debug-non-zts-20100525/xdebug.so
  - -d
  - memory_limit=-1
  - vendor/bin/phpunit
```

값이 `null`이면 이미지의 기본 진입점을 사용합니다.

값이 `[]`(빈 목록)이나 `''`(빈 문자열)이면 이미지가 선언한 기본 진입점을 무시합니다. 다시 말해 비어 있도록 재정의합니다.

### `env_file`

`env_file` 속성은 컨테이너에 전달할 환경 변수가 들어 있는 파일을 하나 이상 지정하는 데 사용됩니다.

```yml
env_file: .env
```

상대 경로는 Compose 파일의 상위 폴더를 기준으로 해석됩니다. 절대 경로를 사용하면 Compose 파일의 이식성이 없어지므로, `env_file`을 설정하는 데 그런 경로를 사용하면 Compose가 경고합니다.

[`environment`](#environment) 섹션에 선언된 환경 변수가 이 값을 재정의합니다. 그 값이 비어 있거나 정의되지 않은 경우에도 마찬가지입니다.

`env_file`은 목록일 수도 있습니다. 목록의 파일은 위에서 아래로 처리됩니다. 두 환경 파일에 같은 변수가 지정되어 있으면 목록에서 마지막 파일의 값이 유지됩니다.

```yml
env_file:
  - ./a.env
  - ./b.env
```

목록 요소를 매핑으로 선언해 추가 속성을 설정할 수도 있습니다.

#### `required`

`required` 속성의 기본값은 `true`입니다. `required`가 `false`로 설정되어 있고 `.env` 파일이 없으면 Compose는 그 항목을 조용히 무시합니다.

```yml
env_file:
  - path: ./default.env
    required: true # default
  - path: ./override.env
    required: false
```

#### `format`

`format` 속성을 사용하면 `env_file`에 다른 파일 형식을 사용할 수 있습니다. 설정하지 않으면 `env_file`은 [`Env_file` 형식](#env_file-format)에 설명된 Compose 규칙에 따라 파싱됩니다.

`raw` 형식을 사용하면 key=value 항목이 있는 `env_file`을 사용하되 Compose가 보간을 위해 값을 파싱하려고 하지 않습니다. 따라서 따옴표와 `$` 기호를 포함한 값을 그대로 전달할 수 있습니다.

```yml
env_file:
  - path: ./default.env
    format: raw
```

#### `Env_file` 형식

`.env` 파일의 각 줄은 `VAR[=[VAL]]` 형식이어야 합니다. 다음 문법 규칙이 적용됩니다.

- `#`으로 시작하는 줄은 주석으로 처리되어 무시됩니다.
- 빈 줄은 무시됩니다.
- 따옴표가 없는 값과 큰따옴표(`"`)로 묶은 값에는 [보간](interpolation.md)이 적용됩니다.
- 각 줄은 키-값 쌍을 나타냅니다. 값은 선택적으로 따옴표로 묶을 수 있습니다.
- 키와 값을 구분하는 구분자는 `=`이나 `:`일 수 있습니다.
- 값 앞뒤의 공백은 무시됩니다.

    - `VAR=VAL` -> `VAL`
    - `VAR="VAL"` -> `VAL`
    - `VAR='VAL'` -> `VAL`
    - `VAR: VAL` -> `VAL`
    - `VAR = VAL  ` -> `VAL` <!-- markdownlint-disable-line no-space-in-code -->

- 따옴표가 없는 값의 인라인 주석 앞에는 공백이 있어야 합니다.

    - `VAR=VAL # comment` -> `VAL`
    - `VAR=VAL# not a comment` -> `VAL# not a comment`

- 따옴표로 묶은 값의 인라인 주석은 닫는 따옴표 뒤에 와야 합니다.

    - `VAR="VAL # not a comment"` -> `VAL # not a comment`
    - `VAR="VAL" # comment` -> `VAL`

- 작은따옴표(`'`)로 묶은 값은 문자 그대로 사용됩니다.

    - `VAR='$OTHER'` -> `$OTHER`
    - `VAR='${OTHER}'` -> `${OTHER}`

- 따옴표는 `\`로 이스케이프할 수 있습니다.

    - `VAR='Let\'s go!'` -> `Let's go!`
    - `VAR="{\"hello\": \"json\"}"` -> `{"hello": "json"}`

- `\n`, `\r`, `\t`, `\\`를 포함한 일반적인 셸 이스케이프 시퀀스는 큰따옴표로 묶은 값에서 지원됩니다.

    - `VAR="some\tvalue"` -> `some  value`
    - `VAR='some\tvalue'` -> `some\tvalue`
    - `VAR=some\tvalue` -> `some\tvalue`

`VAL`은 생략할 수 있으며, 이 경우 변수 값은 빈 문자열입니다. `=VAL`은 생략할 수 있으며, 이 경우 변수가 설정되지 않습니다.

```bash
# Set Rails/Rack environment
RACK_ENV=development
VAR="quoted"
```

### `environment`

`environment` 속성은 컨테이너에 설정할 환경 변수를 정의합니다. `environment`에는 배열이나 맵을 사용할 수 있습니다. true, false, yes, no 같은 불리언 값은 YAML 파서가 True나 False로 변환하지 않도록 따옴표로 묶어야 합니다.

환경 변수는 단일 키로(값이나 등호 없이) 선언할 수 있습니다. 이 경우 Compose는 값을 해석하는 것을 사용자에게 맡깁니다. 값이 해석되지 않으면 변수가 설정되지 않고 서비스 컨테이너 환경에서 제거됩니다.

맵 문법은 다음과 같습니다.

```yml
environment:
  RACK_ENV: development
  SHOW: "true"
  USER_INPUT:
```

배열 문법은 다음과 같습니다.

```yml
environment:
  - RACK_ENV=development
  - SHOW=true
  - USER_INPUT
```

서비스에 `env_file`과 `environment`를 모두 설정하면 `environment`로 설정한 값이 우선합니다.

### `extra_hosts`

`extra_hosts`는 컨테이너 네트워크 인터페이스 구성(Linux의 경우 `/etc/hosts`)에 호스트 이름 매핑을 추가합니다.

#### 짧은 문법

짧은 문법은 목록에 일반 문자열을 사용합니다. 값은 추가 호스트의 호스트 이름과 IP 주소를 `HOSTNAME=IP` 형식으로 설정해야 합니다.

```yml
extra_hosts:
  - "somehost=162.242.195.82"
  - "otherhost=50.31.209.229"
  - "myhostv6=::1"
```

IPv6 주소는 대괄호로 묶을 수 있습니다. 예를 들면 다음과 같습니다.

```yml
extra_hosts:
  - "myhostv6=[::1]"
```

구분자는 `=`을 권장하지만 `:`도 사용할 수 있습니다. Docker Compose 버전 [2.24.1](https://github.com/docker/compose/releases/tag/v2.24.1)에서 도입되었습니다. 예를 들면 다음과 같습니다.

```yml
extra_hosts:
  - "somehost:162.242.195.82"
  - "myhostv6:::1"
```

#### 긴 문법

또는 `extra_hosts`를 호스트 이름과 IP 간의 매핑으로 설정할 수 있습니다.

```yml
extra_hosts:
  somehost: "162.242.195.82"
  otherhost: "50.31.209.229"
  myhostv6: "::1"
```

Compose는 컨테이너의 네트워크 구성에 IP 주소와 호스트 이름이 있는 해당 항목을 만듭니다. 즉 Linux의 경우 `/etc/hosts`에 다음과 같은 줄이 추가됩니다.

```console
162.242.195.82  somehost
50.31.209.229   otherhost
::1             myhostv6
```

### `gpus`

`gpus`는 컨테이너가 사용하도록 할당할 GPU 장치를 지정합니다. 암시적인 `gpu` 기능이 있는 [장치 요청](deploy.md#devices)과 같습니다.

```yaml
services:
  model:
    gpus:
      - driver: 3dfx
        count: 2
```

`gpus`를 문자열 `all`로 설정해 사용할 수 있는 모든 GPU 장치를 컨테이너에 할당할 수도 있습니다.

```yaml
services:
  model:
    gpus: all
```

### `group_add`

`group_add`는 컨테이너 안의 사용자가 속해야 하는 추가 그룹을 이름이나 번호로 지정합니다.

이것이 유용한 예는 (서로 다른 사용자로 실행되는) 여러 컨테이너가 모두 공유 볼륨의 같은 파일을 읽거나 써야 하는 경우입니다. 그 파일을 모든 컨테이너가 공유하는 그룹이 소유하게 하고 `group_add`에 지정할 수 있습니다.

```yml
services:
  myservice:
    image: alpine
    group_add:
      - mail
```

만들어진 컨테이너 안에서 `id`를 실행하면 사용자가 `mail` 그룹에 속한 것으로 표시되어야 합니다. `group_add`를 선언하지 않았다면 그렇지 않았을 것입니다.

### `hostname`

`hostname`은 서비스 컨테이너에 사용할 사용자 지정 호스트 이름을 선언합니다. 유효한 RFC 1123 호스트 이름이어야 합니다.

### `image`

`image`는 컨테이너를 시작할 이미지를 지정합니다. `image`는 Open Container 명세의 [주소 지정 가능한 이미지 형식](https://github.com/opencontainers/org/blob/master/docs/docs/introduction/digests.md)인 `[<registry>/][<project>/]<image>[:<tag>|@<digest>]`를 따라야 합니다.

```yml
    image: redis
    image: redis:5
    image: redis@sha256:0ed5d5928d4737458944eb604cc8509e245c3e19d02ad83935398bc4b991aac7
    image: library/redis
    image: docker.io/library/redis
    image: my_private.registry:5000/redis
```

이미지가 플랫폼에 존재하지 않으면 Compose는 `pull_policy`에 따라 이미지를 가져오려고 시도합니다. [Compose Build 명세](build.md)도 사용한다면 소스에서 이미지를 빌드하는 것과 가져오는 것 사이의 우선순위를 제어하는 다른 옵션이 있지만, 이미지를 가져오는 것이 기본 동작입니다.

`build` 섹션이 선언되어 있으면 Compose 파일에서 `image`를 생략할 수 있습니다. Compose Build 명세를 사용하지 않는데 Compose 파일에 `image`가 없으면 Compose가 동작하지 않습니다.

### `init`

`init`은 시그널을 전달하고 프로세스를 정리하는 init 프로세스(PID 1)를 컨테이너 안에서 실행합니다. 서비스에 이 기능을 활성화하려면 이 옵션을 `true`로 설정하세요.

```yml
services:
  web:
    image: alpine:latest
    init: true
```

사용되는 init 바이너리는 플랫폼에 따라 다릅니다.

### `ipc`

`ipc`는 서비스 컨테이너가 설정하는 IPC 격리 모드를 구성합니다.

- `shareable`: 컨테이너에 자체 비공개 IPC 네임스페이스를 부여하며 다른 컨테이너와 공유할 수 있습니다.
- `service:{name}`: 컨테이너가 다른 컨테이너의 (`shareable`) IPC 네임스페이스에 참여하게 합니다.

```yml
    ipc: "shareable"
    ipc: "service:[service name]"
```

### `isolation`

`isolation`은 컨테이너의 격리 기술을 지정합니다. 지원되는 값은 플랫폼에 따라 다릅니다.

### `labels`

`labels`는 컨테이너에 메타데이터를 추가합니다. 배열이나 맵을 사용할 수 있습니다.

레이블이 다른 소프트웨어가 사용하는 레이블과 충돌하지 않도록 역방향 DNS 표기법을 사용하는 것이 좋습니다.

```yml
labels:
  com.example.description: "Accounting webapp"
  com.example.department: "Finance"
  com.example.label-with-empty-value: ""
```

```yml
labels:
  - "com.example.description=Accounting webapp"
  - "com.example.department=Finance"
  - "com.example.label-with-empty-value"
```

Compose는 표준 레이블로 컨테이너를 만듭니다.

- `com.docker.compose.project`는 Compose가 만든 모든 자원에 사용자 프로젝트 이름으로 설정됩니다.
- `com.docker.compose.service`는 서비스 컨테이너에 Compose 파일에 정의된 서비스 이름으로 설정됩니다.

`com.docker.compose` 레이블 접두사는 예약되어 있습니다. Compose 파일에 이 접두사가 있는 레이블을 지정하면 런타임 오류가 발생합니다.

### `label_file`

`label_file` 속성을 사용하면 외부 파일이나 파일 목록에서 서비스의 레이블을 로드할 수 있습니다. Compose 파일을 어지럽히지 않고 여러 레이블을 관리하는 편리한 방법을 제공합니다.

파일은 `env_file`과 비슷한 키-값 형식을 사용합니다. 여러 파일을 목록으로 지정할 수 있습니다. 여러 파일을 사용하면 목록에 나타나는 순서대로 처리됩니다. 같은 레이블이 여러 파일에 정의되어 있으면 목록에서 마지막 파일의 값이 앞선 값을 재정의합니다.

```yaml
services:
  one:
    label_file: ./app.labels

  two:
    label_file:
      - ./app.labels
      - ./additional.labels
```

레이블이 `label_file`과 `labels` 속성에 모두 정의되어 있으면 [labels](#labels)의 값이 우선합니다.

### `logging`

`logging`은 서비스의 로깅 구성을 정의합니다.

```yml
logging:
  driver: syslog
  options:
    syslog-address: "tcp://192.168.0.42:123"
```

`driver` 이름은 서비스 컨테이너의 로깅 드라이버를 지정합니다. 기본값과 사용할 수 있는 값은 플랫폼에 따라 다릅니다. 드라이버별 옵션은 `options`에 키-값 쌍으로 설정할 수 있습니다.

### `mac_address`

> Docker Compose 버전 2.24.0 이상에서 사용할 수 있습니다.

`mac_address`는 서비스 컨테이너의 Mac 주소를 설정합니다.

!!! note "Note"

    Docker Engine >= v25.0 같은 컨테이너 런타임은 이 값을 거부할 수 있습니다. 그런 경우 대신 [networks.mac_address](#mac_address)를 사용하세요.

### `mem_limit`

`mem_limit`은 컨테이너가 할당할 수 있는 메모리양의 제한을 [바이트 값](extension.md#specifying-byte-values)을 표현하는 문자열로 구성합니다.

설정하는 경우 `mem_limit`은 [Deploy 명세](deploy.md#memory)의 `limits.memory` 속성과 일치해야 합니다.

### `mem_reservation`

`mem_reservation`은 컨테이너가 할당할 수 있는 메모리양의 예약을 [바이트 값](extension.md#specifying-byte-values)을 표현하는 문자열로 구성합니다.

설정하는 경우 `mem_reservation`은 [Deploy 명세](deploy.md#memory)의 `reservations.memory` 속성과 일치해야 합니다.

### `mem_swappiness`

`mem_swappiness`는 호스트 커널이 컨테이너가 사용하는 익명 메모리 페이지를 스왑 아웃하는 비율을 0에서 100 사이의 백분율 값으로 정의합니다.

- `0`: 익명 페이지 스와핑을 끕니다.
- `100`: 모든 익명 페이지를 스왑할 수 있게 설정합니다.

기본값은 플랫폼에 따라 다릅니다.

### `memswap_limit`

`memswap_limit`은 컨테이너가 디스크로 스왑할 수 있는 메모리양을 정의합니다. [`memory`](deploy.md#memory)도 설정한 경우에만 의미가 있는 수정자 속성입니다. 스왑을 사용하면 컨테이너가 사용할 수 있는 모든 메모리를 소진했을 때 초과 메모리 요구량을 디스크에 쓸 수 있습니다. 메모리를 디스크로 자주 스왑하는 애플리케이션에는 성능 저하가 있습니다.

- `memswap_limit`을 양의 정수로 설정하면 `memory`와 `memswap_limit`을 모두 설정해야 합니다. `memswap_limit`은 사용할 수 있는 메모리와 스왑의 총량을 나타내고, `memory`는 스왑이 아닌 메모리가 사용하는 양을 제어합니다. 따라서 `memory`="300m"이고 `memswap_limit`="1g"이면 컨테이너는 메모리 300m과 스왑 700m(1g - 300m)을 사용할 수 있습니다.
- `memswap_limit`을 0으로 설정하면 설정이 무시되고 값이 설정되지 않은 것으로 처리됩니다.
- `memswap_limit`을 `memory`와 같은 값으로 설정하고 `memory`를 양의 정수로 설정하면 컨테이너는 스왑에 접근할 수 없습니다.
- `memswap_limit`을 설정하지 않고 `memory`를 설정하면, 호스트에 스왑 메모리가 구성된 경우 컨테이너는 `memory` 설정만큼 스왑을 사용할 수 있습니다. 예를 들어 `memory`="300m"이고 `memswap_limit`을 설정하지 않으면 컨테이너는 메모리와 스왑을 합쳐 600m을 사용할 수 있습니다.
- `memswap_limit`을 명시적으로 -1로 설정하면 컨테이너는 호스트 시스템에서 사용할 수 있는 양까지 스왑을 무제한으로 사용할 수 있습니다.

### `models`

`models`는 서비스가 런타임에 사용해야 하는 AI 모델을 정의합니다. 참조된 각 모델은 [`models` 최상위 요소](models.md) 아래에 정의해야 합니다.

```yaml
services:
  short_syntax:
    image: app
    models:
      - my_model
  long_syntax:
    image: app
    models:
      my_model:
        endpoint_var: MODEL_URL
        model_var: MODEL
```

서비스가 모델에 연결되면 Docker Compose는 환경 변수를 주입해 연결 세부 정보와 모델 식별자를 컨테이너에 전달합니다. 이렇게 하면 애플리케이션이 값을 하드 코딩하지 않고 런타임에 동적으로 모델을 찾아 통신할 수 있습니다.

#### 긴 문법

긴 문법을 사용하면 환경 변수 이름을 더 세밀하게 제어할 수 있습니다.

- `endpoint_var`는 모델 러너의 URL을 담는 환경 변수의 이름을 설정합니다.
- `model_var`는 모델 식별자를 담는 환경 변수의 이름을 설정합니다.

둘 중 하나를 생략하면 Compose는 다음 규칙에 따라 모델 키를 바탕으로 환경 변수 이름을 자동으로 생성합니다.

- 모델 키를 대문자로 변환합니다.
- '-' 문자를 '_'로 바꿉니다.
- 엔드포인트 변수에는 `_URL`을 덧붙입니다.

### `network_mode`

`network_mode`는 서비스 컨테이너의 네트워크 모드를 설정합니다.

- `bridge`: 컨테이너를 프로젝트별 네트워크 대신 Docker의 기본 브리지 네트워크에 연결합니다. 기본 브리지 네트워크의 컨테이너는 서비스 이름으로 서로를 해석할 수 없습니다. DNS 해석이 필요하면 대신 사용자 정의 네트워크를 사용하세요.
- `none`: 모든 컨테이너 네트워킹을 끕니다.
- `host`: 컨테이너에 호스트의 네트워크 인터페이스에 대한 직접 접근 권한을 부여합니다.
- `service:{name}`: 서비스 이름으로 참조해 컨테이너가 지정한 컨테이너에 접근할 수 있게 합니다.
- `container:{name}`: 컨테이너 ID로 참조해 컨테이너가 지정한 컨테이너에 접근할 수 있게 합니다.

컨테이너 네트워크에 대한 자세한 내용은 [Docker Engine 문서](../../engine/network/index.md#container-networks)를 참고하세요.

```yml
    network_mode: "bridge"
    network_mode: "host"
    network_mode: "none"
    network_mode: "service:[service name]"
```

설정하면 [`networks`](#networks) 속성을 사용할 수 없으며, 두 속성이 모두 있는 Compose 파일은 Compose가 거부합니다.

### `networks`

`networks` 속성은 `networks` 최상위 요소 아래의 항목을 참조해 서비스 컨테이너가 연결되는 네트워크를 정의합니다. `networks` 속성은 컨테이너의 네트워킹 측면을 관리하는 데 도움이 되며, Docker 환경 안에서 서비스를 분할하고 상호 작용하게 하는 방식을 제어할 수 있게 합니다. 해당 서비스의 컨테이너가 연결해야 하는 네트워크를 지정하는 데 사용됩니다. 컨테이너가 서로 그리고 외부와 통신하는 방식을 정의하는 데 중요합니다.

```yml
services:
  some-service:
    networks:
      - some-network
      - other-network
```

`networks` 최상위 요소에 대한 자세한 내용은 [네트워크](networks.md)를 참고하세요.

#### 암시적 기본 네트워크

Compose 파일에서 `networks`가 비어 있거나 없으면 Compose는 서비스가 `default` 네트워크에 연결되는 암시적 정의가 있는 것으로 간주합니다.

```yml
services:
  some-service:
    image: foo
```

이 예는 실제로 다음과 같습니다.

```yml
services:
  some-service:
    image: foo
    networks:
      default: {}
```

서비스를 네트워크에 연결하지 않으려면 [`network_mode: none`](#network_mode)을 설정해야 합니다.

#### `aliases`

`aliases`는 네트워크에서 서비스의 대체 호스트 이름을 선언합니다. 같은 네트워크의 다른 컨테이너는 서비스 이름이나 별칭을 사용해 서비스의 컨테이너 가운데 하나에 연결할 수 있습니다.

`aliases`의 범위는 네트워크이므로 같은 서비스가 네트워크마다 다른 별칭을 가질 수 있습니다.

!!! note "Note"

    네트워크 전체 별칭은 여러 컨테이너가, 심지어 여러 서비스가 공유할 수 있습니다. 그런 경우 이름이 정확히 어떤 컨테이너로 해석되는지는 보장되지 않습니다.

```yml
services:
  some-service:
    networks:
      some-network:
        aliases:
          - alias1
          - alias3
      other-network:
        aliases:
          - alias2
```

다음 예에서 `frontend` 서비스는 `back-tier` 네트워크에서 호스트 이름 `backend`나 `database`로 `backend` 서비스에 접근할 수 있습니다. `monitoring` 서비스는 `admin` 네트워크에서 `backend`나 `mysql`로 같은 `backend` 서비스에 접근할 수 있습니다.

```yml
services:
  frontend:
    image: example/webapp
    networks:
      - front-tier
      - back-tier

  monitoring:
    image: example/monitoring
    networks:
      - admin

  backend:
    image: example/backend
    networks:
      back-tier:
        aliases:
          - database
      admin:
        aliases:
          - mysql

networks:
  front-tier: {}
  back-tier: {}
  admin: {}
```

#### use_service_name_alias

**요구 사항:** Docker Compose [5.7.0](https://github.com/docker/compose/releases/tag/v5.7.0) 이상

`use_service_name_alias`는 네트워크에서 서비스 이름을 서비스 컨테이너의 별칭으로 등록할지 제어합니다. 기본값은 `true`입니다. `networks`의 긴 문법이 필요합니다.

`false`로 설정하면 이 네트워크에서 서비스 이름은 별칭이 아닙니다. [`aliases`](#aliases)에 나열된 값은 영향을 받지 않으며, 서비스의 다른 네트워크도 영향을 받지 않습니다.

다른 파일 위에 병합된 Compose 파일이 속성을 다시 `true`로 설정할 수 있도록 설정되지 않은 값과 `false`를 구분해야 합니다.

같은 이름의 서비스를 정의하는 여러 Compose 애플리케이션이 네트워크를 공유할 때 유용합니다. 그렇지 않으면 이름이 그 가운데 아무 컨테이너로나 해석될 수 있습니다. 대신 각 서비스에 고유한 별칭을 지정하세요.

```yml
networks:
  shared:
    external: true

services:
  database:
    networks:
      shared:
        aliases:
          - project1-database
        use_service_name_alias: false
```

서비스 이름이 등록된 다른 네트워크에 서비스가 연결되어 있지 않으면 다른 서비스는 더 이상 서비스 이름으로 접근할 수 없습니다. `aliases`를 사용해 그 네트워크에서 이름을 지정하세요. [`links`](services.md#links)는 영향을 받지 않습니다.

!!! note "Note"

    `use_service_name_alias`는 이름 해석에만 영향을 줍니다. 네트워크를 격리하지는 않습니다. 네트워크에 연결된 컨테이너는 여전히 IP 주소나 별칭으로 서비스에 접근할 수 있습니다.

#### `interface_name`

`interface_name`을 사용하면 서비스를 특정 네트워크에 연결하는 데 사용하는 네트워크 인터페이스의 이름을 지정할 수 있습니다. 서비스와 네트워크 전반에서 일관되고 예측 가능한 인터페이스 이름을 보장합니다.

```yaml
services:
  backend:
    image: alpine
    command: ip link show
    networks:
      back-tier:
        interface_name: eth0
```

예제 Compose 애플리케이션을 실행하면 다음과 같이 표시됩니다.

```console
backend-1  | 11: eth0@if64: <BROADCAST,MULTICAST,UP,LOWER_UP,M-DOWN> mtu 1500 qdisc noqueue state UP
```

#### `ipv4_address`, `ipv6_address`

네트워크에 참여할 때 서비스 컨테이너의 고정 IP 주소를 지정합니다.

[최상위 networks 섹션](networks.md)의 해당 네트워크 구성에는 각 고정 주소를 포함하는 서브넷 구성이 있는 `ipam` 속성이 있어야 합니다.

```yml
services:
  frontend:
    image: example/webapp
    networks:
      front-tier:
        ipv4_address: 172.16.238.10
        ipv6_address: 2001:3984:3989::10

networks:
  front-tier:
    ipam:
      driver: default
      config:
        - subnet: "172.16.238.0/24"
        - subnet: "2001:3984:3989::/64"
```

#### `link_local_ips`

`link_local_ips`는 링크 로컬 IP의 목록을 지정합니다. 링크 로컬 IP는 잘 알려진 서브넷에 속하는 특수한 IP이며 순전히 운영자가 관리하고, 일반적으로 배포되는 아키텍처에 따라 달라집니다.

예를 들면 다음과 같습니다.

```yaml
services:
  app:
    image: busybox
    command: top
    networks:
      app_net:
        link_local_ips:
          - 57.123.22.11
          - 57.123.22.13
networks:
  app_net:
    driver: bridge
```

#### `mac_address`

`mac_address`는 서비스 컨테이너가 이 특정 네트워크에 연결할 때 사용하는 Mac 주소를 설정합니다.

#### `driver_opts`

`driver_opts`는 드라이버에 전달할 옵션 목록을 키-값 쌍으로 지정합니다. 이 옵션은 드라이버에 따라 다릅니다. 자세한 내용은 드라이버 문서를 참고하세요.

```yml
services:
  app:
    networks:
      app_net:
        driver_opts:
          foo: "bar"
          baz: 1
```

#### `gw_priority`

`gw_priority`가 가장 높은 네트워크가 서비스 컨테이너의 기본 게이트웨이로 선택됩니다. 지정하지 않으면 기본값은 0입니다.

다음 예에서는 `app_net_2`가 기본 게이트웨이로 선택됩니다.

```yaml
services:
  app:
    image: busybox
    command: top
    networks:
      app_net_1:
      app_net_2:
        gw_priority: 1
      app_net_3:
networks:
  app_net_1:
  app_net_2:
  app_net_3:
```

#### `priority`

`priority`는 Compose가 서비스의 컨테이너를 네트워크에 연결하는 순서를 나타냅니다. 지정하지 않으면 기본값은 0입니다.

컨테이너 런타임이 서비스 수준에서 `mac_address` 속성을 받으면 `priority`가 가장 높은 네트워크에 적용됩니다. 그 밖의 경우에는 `networks.mac_address` 속성을 사용하세요.

`priority`는 어떤 네트워크가 기본 게이트웨이로 선택되는지에 영향을 주지 않습니다. 대신 [`gw_priority`](#gw_priority) 속성을 사용하세요.

`priority`는 네트워크 연결이 컨테이너에 추가되는 순서를 제어하지 않으므로, 컨테이너의 장치 이름(`eth0` 등)을 결정하는 데 사용할 수 없습니다.

```yaml
services:
  app:
    image: busybox
    command: top
    networks:
      app_net_1:
        priority: 1000
      app_net_2:

      app_net_3:
        priority: 100
networks:
  app_net_1:
  app_net_2:
  app_net_3:
```

### `oom_kill_disable`

`oom_kill_disable`을 설정하면 Compose는 메모리가 고갈되는 경우 플랫폼이 컨테이너를 종료하지 않도록 구성합니다.

### `oom_score_adj`

`oom_score_adj`는 메모리가 고갈되는 경우 플랫폼이 컨테이너를 종료하는 우선도를 조정합니다. 값은 -1000,1000 범위 안에 있어야 합니다.

### `pid`

`pid`는 Compose가 만드는 컨테이너의 PID 모드를 설정합니다. 지원되는 값은 플랫폼에 따라 다릅니다.

### `pids_limit`

`pids_limit`은 컨테이너의 PID 제한을 조정합니다. PID를 무제한으로 허용하려면 -1로 설정하세요.

```yml
pids_limit: 10
```

설정하는 경우 `pids_limit`은 [Deploy 명세](deploy.md#pids)의 `pids` 속성과 일치해야 합니다.

### `platform`

`platform`은 서비스의 컨테이너가 실행되는 대상 플랫폼을 정의합니다. `os[/arch[/variant]]` 문법을 사용합니다.

`os`, `arch`, `variant`의 값은 [OCI 이미지 명세](https://github.com/opencontainers/image-spec/blob/v1.0.2/image-index.md)가 사용하는 규칙을 따라야 합니다.

Compose는 이 속성을 사용해 어떤 버전의 이미지를 가져올지, 서비스의 빌드를 어떤 플랫폼에서 수행할지를 결정합니다.

```yml
platform: darwin
platform: windows/amd64
platform: linux/arm64/v8
```

### `privileged`

`privileged`는 상승된 권한으로 실행되도록 서비스 컨테이너를 구성합니다. 지원 여부와 실제 영향은 플랫폼에 따라 다릅니다.

### `pull_policy`

`pull_policy`는 Compose가 이미지를 가져오기 시작할 때 내리는 결정을 정의합니다. 가능한 값은 다음과 같습니다.

- `always`: Compose가 항상 레지스트리에서 이미지를 가져옵니다.
- `never`: Compose가 레지스트리에서 이미지를 가져오지 않고 플랫폼에 캐시된 이미지에 의존합니다. 캐시된 이미지가 없으면 실패를 보고합니다.
- `missing`: 플랫폼 캐시에서 이미지를 사용할 수 없을 때만 Compose가 이미지를 가져옵니다. [Compose Build 명세](build.md)를 함께 사용하지 않는다면 이것이 기본 옵션입니다. `if_not_present`는 하위 호환성을 위해 이 값의 별칭으로 간주됩니다. `missing` 풀 정책을 사용하더라도 `latest` 태그는 항상 가져옵니다.
- `build`: Compose가 이미지를 빌드합니다. 이미지가 이미 있으면 다시 빌드합니다.
- `daily`: 마지막으로 가져온 지 24시간이 넘었으면 Compose가 레지스트리에서 이미지 업데이트를 확인합니다.
- `weekly`: 마지막으로 가져온 지 7일이 넘었으면 Compose가 레지스트리에서 이미지 업데이트를 확인합니다.
- `every_<duration>`: 마지막으로 가져온 시점이 `<duration>` 이전이면 Compose가 레지스트리에서 이미지 업데이트를 확인합니다. 기간은 주(`w`), 일(`d`), 시간(`h`), 분(`m`), 초(`s`) 또는 이들의 조합으로 표현할 수 있습니다.

```yaml
services:
  test:
    image: nginx
    pull_policy: every_12h
```

### `read_only`

`read_only`는 읽기 전용 파일 시스템으로 만들어지도록 서비스 컨테이너를 구성합니다.

### `runtime`

`runtime`은 서비스의 컨테이너에 사용할 런타임을 지정합니다.

예를 들어 `runtime`은 "runc" 같은 [OCI 런타임 명세 구현](https://github.com/opencontainers/runtime-spec/blob/master/implementations.md)의 이름일 수 있습니다.

```yml
web:
  image: busybox:latest
  command: true
  runtime: runc
```

기본값은 `runc`입니다. 다른 런타임을 사용하려면 [대체 런타임](../../engine/daemon/alternative-runtimes.md)을 참고하세요.

### `secrets`

`secrets` 속성은 secrets 최상위 요소에 정의된 민감한 데이터에 대한 접근 권한을 서비스별로 부여합니다. 서비스에 여러 시크릿에 대한 접근 권한을 부여할 수 있습니다.

짧은 문법과 긴 문법의 두 가지 문법 변형을 지원합니다. 같은 Compose 파일에서 시크릿의 긴 문법과 짧은 문법을 함께 사용할 수 있습니다.

시크릿이 플랫폼에 존재하지 않거나 Compose 파일의 [`secrets` 최상위 섹션](secrets.md)에 정의되어 있지 않으면 Compose가 오류를 보고합니다.

최상위 `secrets`에 시크릿을 정의하는 것이 서비스에 접근 권한을 부여한다는 뜻은 아닙니다. 그런 권한 부여는 서비스 명세 안에서 [secrets](secrets.md) 서비스 요소로 명시해야 합니다.

#### 짧은 문법

짧은 문법 변형은 시크릿 이름만 지정합니다. 이렇게 하면 컨테이너에 시크릿에 대한 접근 권한이 부여되고 컨테이너 안의 `/run/secrets/<secret_name>`에 읽기 전용으로 마운트됩니다. 소스 이름과 대상 마운트 지점은 모두 시크릿 이름으로 설정됩니다.

다음 예는 짧은 문법을 사용해 `frontend` 서비스에 `server-certificate` 시크릿에 대한 접근 권한을 부여합니다. `server-certificate`의 값은 `./server.cert` 파일의 내용으로 설정됩니다.

```yml
services:
  frontend:
    image: example/webapp
    secrets:
      - server-certificate
secrets:
  server-certificate:
    file: ./server.cert
```

#### 긴 문법

긴 문법을 사용하면 서비스의 컨테이너 안에 시크릿을 만드는 방식을 더 세밀하게 제어할 수 있습니다.

- `source`: 플랫폼에 있는 시크릿의 이름입니다.
- `target`: 서비스의 태스크 컨테이너에서 `/run/secrets/`에 마운트할 파일의 이름이거나, 다른 위치가 필요한 경우 파일의 절대 경로입니다. 지정하지 않으면 기본값은 `source`입니다.
- `uid`와 `gid`: 서비스의 태스크 컨테이너에서 `/run/secrets/` 안의 파일을 소유하는 숫자 uid 또는 gid입니다.
- `mode`: 서비스의 태스크 컨테이너에서 `/run/secrets/`에 마운트할 파일의 [권한](https://wintelguy.com/permissions-calc.pl)이며 8진수 표기법으로 지정합니다. 기본값은 누구나 읽을 수 있는 권한(모드 `0444`)입니다. 쓰기 비트를 설정하면 무시되어야 합니다. 실행 비트는 설정할 수 있습니다.

`uid`, `gid`, `mode` 속성은 시크릿의 소스가 [`environment`](secrets.md)인 경우에만 Docker Compose에서 구현되어 있다는 점에 유의하세요. 소스가 [`file`](secrets.md)이면 Compose는 내부적으로 `uid` 재매핑을 허용하지 않는 바인드 마운트를 사용하며, 이 속성은 조용히 무시됩니다.

다음 예는 컨테이너 안에서 `my-token` 시크릿 파일의 이름을 설정하고, 모드를 `0440`(그룹 읽기 가능)으로 설정하고, 사용자와 그룹을 `103`으로 설정합니다. `my-token`의 값은 `MY_TOKEN` 환경 변수에서 읽습니다.

```yml
services:
  frontend:
    image: example/webapp
    secrets:
      - source: my-token
        uid: "103"
        gid: "103"
        mode: 0o440
secrets:
  my-token:
    environment: "MY_TOKEN"
```

### `security_opt`

`security_opt`는 각 컨테이너의 기본 레이블 지정 체계를 재정의합니다.

옵션은 `option=value`나 `option:value` 문법을 받습니다. `no-new-privileges` 같은 불리언 옵션은 값을 완전히 생략할 수 있으며, 이 경우 옵션이 활성화된 것으로 처리됩니다. 다음 문법은 모두 같습니다.

```yml
security_opt:
  - no-new-privileges
  - no-new-privileges=true
  - no-new-privileges:true
```

```yml
security_opt:
  - label=user:USER
  - label=role:ROLE
```

재정의할 수 있는 추가 기본 레이블 지정 체계는 [보안 구성](https://docs.docker.com/reference/cli/docker/container/run/#security-opt)을 참고하세요.

### `shm_size`

`shm_size`는 서비스 컨테이너에 허용되는 공유 메모리(Linux의 `/dev/shm` 파티션)의 크기를 구성합니다. [바이트 값](extension.md#specifying-byte-values)으로 지정합니다.

### `stop_grace_period`

`stop_grace_period`는 컨테이너를 중지하려고 할 때 컨테이너가 SIGTERM(또는 [`stop_signal`](#stop_signal)로 지정한 중지 시그널)을 처리하지 않으면 SIGKILL을 보내기 전에 Compose가 얼마나 기다려야 하는지 지정합니다. [기간](extension.md#specifying-durations)으로 지정합니다.

```yml
    stop_grace_period: 1s
    stop_grace_period: 1m30s
```

SIGKILL을 보내기 전에 컨테이너가 종료되기를 기다리는 기본값은 10초입니다.

### `stop_signal`

`stop_signal`은 Compose가 서비스 컨테이너를 중지하는 데 사용하는 시그널을 정의합니다. 설정하지 않으면 Compose는 `SIGTERM`을 보내 컨테이너를 중지합니다.

```yml
stop_signal: SIGUSR1
```

### `storage_opt`

`storage_opt`는 서비스의 스토리지 드라이버 옵션을 정의합니다.

```yml
storage_opt:
  size: '1G'
```

### `sysctls`

`sysctls`는 컨테이너에 설정할 커널 매개변수를 정의합니다. `sysctls`에는 배열이나 맵을 사용할 수 있습니다.

```yml
sysctls:
  net.core.somaxconn: 1024
  net.ipv4.tcp_syncookies: 0
```

```yml
sysctls:
  - net.core.somaxconn=1024
  - net.ipv4.tcp_syncookies=0
```

커널에서 네임스페이스로 분리된 sysctl만 사용할 수 있습니다. Docker는 호스트 시스템까지 수정하는 sysctl을 컨테이너 안에서 변경하는 것을 지원하지 않습니다. 지원되는 sysctl의 개요는 [런타임에 네임스페이스가 있는 커널 매개변수(sysctl) 구성하기](https://docs.docker.com/reference/cli/docker/container/run/#sysctl)를 참고하세요.

### `tmpfs`

`tmpfs`는 컨테이너 안에 임시 파일 시스템을 마운트합니다. 단일 값이나 목록일 수 있습니다.

```yml
tmpfs:
 - <path>
 - <path>:<options>
```

- `path`: tmpfs가 마운트될 컨테이너 안의 경로입니다.
- `options`: tmpfs 마운트 옵션의 쉼표로 구분된 목록입니다.

사용할 수 있는 옵션은 다음과 같습니다.

- `mode`: 파일 시스템 권한을 설정합니다.
- `uid`: 마운트된 tmpfs를 소유하는 사용자 ID를 설정합니다.
- `gid`: 마운트된 tmpfs를 소유하는 그룹 ID를 설정합니다.

```yml
services:
  app:
    tmpfs:
      - /data:mode=755,uid=1009,gid=1009
      - /run
```

### `ulimits`

`ulimits`는 컨테이너의 기본 `ulimits`를 재정의합니다. 단일 제한은 정수로, 소프트/하드 제한은 매핑으로 지정합니다.

```yml
ulimits:
  nproc: 65535
  nofile:
    soft: 20000
    hard: 40000
```

### `use_api_socket`

`use_api_socket`을 설정하면 컨테이너가 API 소켓을 통해 하위 컨테이너 엔진과 상호 작용할 수 있습니다. 자격 증명이 컨테이너 안에 마운트되므로 컨테이너는 컨테이너 엔진과 관련된 명령을 순수하게 위임받아 수행합니다. 일반적으로 컨테이너가 실행하는 명령은 레지스트리에 `pull`과 `push`를 할 수 있습니다.

### `user`

`user`는 컨테이너 프로세스를 실행하는 데 사용하는 사용자를 재정의합니다. 기본값은 Dockerfile `USER`처럼 이미지가 설정합니다. 설정되어 있지 않으면 `root`입니다.

### `userns_mode`

`userns_mode`는 서비스의 사용자 네임스페이스를 설정합니다. 지원되는 값은 플랫폼에 따라 다르며 플랫폼 구성에 따라 달라질 수 있습니다.

```yml
userns_mode: "host"
```

### `uts`

`uts`는 서비스 컨테이너에 설정된 UTS 네임스페이스 모드를 구성합니다. 지정하지 않으면 지원되는 경우 런타임이 UTS 네임스페이스 할당을 결정합니다. 사용할 수 있는 값은 다음과 같습니다.

- `'host'`: 컨테이너가 호스트와 같은 UTS 네임스페이스를 사용하게 합니다.

```yml
    uts: "host"
```

### `volumes`

`volumes` 속성은 서비스 컨테이너가 접근할 수 있는 마운트 호스트 경로나 이름 있는 볼륨을 정의합니다. `volumes`를 사용해 `volume`, `bind`, `tmpfs`, `npipe` 같은 여러 유형의 마운트를 정의할 수 있습니다.

마운트가 호스트 경로이고 단일 서비스에서만 사용된다면 서비스 정의의 일부로 선언할 수 있습니다. 여러 서비스에서 볼륨을 재사용하려면 이름 있는 볼륨을 `volumes` 최상위 요소에 선언해야 합니다.

다음 예는 `backend` 서비스가 사용하는 이름 있는 볼륨(`db-data`)과 단일 서비스에 정의된 바인드 마운트를 보여 줍니다.

```yml
services:
  backend:
    image: example/backend
    volumes:
      - type: volume
        source: db-data
        target: /data
        volume:
          nocopy: true
          subpath: sub
      - type: bind
        source: /var/run/postgres/postgres.sock
        target: /var/run/postgres/postgres.sock

volumes:
  db-data:
```

`volumes` 최상위 요소에 대한 자세한 내용은 [볼륨](volumes.md)을 참고하세요.

#### 짧은 문법

짧은 문법은 콜론으로 구분된 값이 있는 단일 문자열을 사용해 볼륨 마운트(`VOLUME:CONTAINER_PATH`)나 접근 모드가 있는 볼륨 마운트(`VOLUME:CONTAINER_PATH:ACCESS_MODE`)를 지정합니다.

- `VOLUME`: 컨테이너를 호스팅하는 플랫폼의 호스트 경로(바인드 마운트)이거나 볼륨 이름일 수 있습니다.
- `CONTAINER_PATH`: 볼륨이 마운트되는 컨테이너 안의 경로입니다.
- `ACCESS_MODE`: 쉼표 `,`로 구분된 옵션 목록입니다.

    - `rw`: 읽기와 쓰기 접근입니다. 지정하지 않으면 기본값입니다.
    - `ro`: 읽기 전용 접근입니다.
    - `z`: 바인드 마운트 호스트 콘텐츠가 여러 컨테이너 간에 공유됨을 나타내는 SELinux 옵션입니다.
    - `Z`: 바인드 마운트 호스트 콘텐츠가 비공개이며 다른 컨테이너와 공유되지 않음을 나타내는 SELinux 옵션입니다.

!!! note "Note"

    SELinux가 없는 플랫폼에서는 SELinux 레이블 재지정 바인드 마운트 옵션이 무시됩니다.

!!! note "Note"

    상대 호스트 경로는 로컬 컨테이너 런타임에 배포하는 Compose에서만 지원됩니다. 상대 경로는 Compose 파일의 상위 디렉터리를 기준으로 해석되며, 이는 로컬인 경우에만 적용할 수 있기 때문입니다. 로컬이 아닌 플랫폼에 배포할 때 Compose는 상대 호스트 경로를 사용하는 Compose 파일을 오류와 함께 거부합니다. 이름 있는 볼륨과의 모호성을 피하기 위해 상대 경로는 항상 `.`이나 `..`로 시작해야 합니다.

!!! note "Note"

    바인드 마운트의 경우 짧은 문법은 호스트의 소스 경로에 디렉터리가 없으면 디렉터리를 만듭니다. 레거시 `docker-compose`와의 하위 호환성을 위한 것입니다. 긴 문법을 사용하고 `create_host_path`를 `false`로 설정하면 이를 막을 수 있습니다.

#### 긴 문법

긴 문법을 사용하면 짧은 형식으로 표현할 수 없는 추가 필드를 구성할 수 있습니다.

- `type`: 마운트 유형입니다. `volume`, `bind`, `tmpfs`, `image`, `npipe`, `cluster` 가운데 하나입니다.
- `source`: 마운트의 소스입니다. 바인드 마운트의 경우 호스트의 경로, 이미지 마운트의 경우 Docker 이미지 참조, 또는 [최상위 `volumes` 키](volumes.md)에 정의된 볼륨의 이름입니다. tmpfs 마운트에는 적용되지 않습니다.
- `target`: 볼륨이 마운트되는 컨테이너 안의 경로입니다.
- `read_only`: 볼륨을 읽기 전용으로 설정하는 플래그입니다.
- `bind`: 추가 바인드 옵션을 구성하는 데 사용됩니다.

    - `propagation`: 바인드에 사용되는 전파 모드입니다.
    - `create_host_path`: 호스트의 소스 경로에 아무것도 없으면 디렉터리를 만듭니다. 기본값은 `true`입니다.
    - `selinux`: SELinux 레이블 재지정 옵션 `z`(공유) 또는 `Z`(비공개)입니다.

- `volume`: 추가 볼륨 옵션을 구성합니다.

    - `nocopy`: 볼륨을 만들 때 컨테이너에서 데이터를 복사하지 않게 하는 플래그입니다.
    - `subpath`: 볼륨 루트 대신 마운트할 볼륨 안의 경로입니다.

- `tmpfs`: 추가 tmpfs 옵션을 구성합니다.

    - `size`: tmpfs 마운트의 크기(바이트)입니다(숫자 또는 바이트 단위).
    - `mode`: tmpfs 마운트의 파일 모드로, Unix 권한 비트를 8진수로 나타냅니다. Docker Compose 버전 [2.14.0](https://github.com/docker/compose/releases/tag/v2.14.0)에서 도입되었습니다.

- `image`: 추가 이미지 옵션을 구성합니다.

    - `subpath`: 이미지 루트 대신 마운트할 소스 이미지 안의 경로입니다. [Docker Compose 버전 2.35.0](https://github.com/docker/compose/releases/tag/v2.35.0)에서 사용할 수 있습니다.

- `consistency`: 마운트의 일관성 요구 사항입니다. 사용할 수 있는 값은 플랫폼에 따라 다릅니다.

!!! tip "Tip"

    대규모 저장소나 모노레포, 또는 코드베이스 규모를 더 이상 감당하지 못하는 가상 파일 시스템을 사용하고 있나요? 이제 Compose는 [동기화된 파일 공유](https://docs.docker.com/desktop/features/synchronized-file-sharing/)를 활용해 바인드 마운트에 대한 파일 공유를 자동으로 만듭니다. 유료 구독으로 Docker에 로그인했는지, Docker Desktop의 설정에서 **Access experimental features**와 **Manage Synchronized file shares with Compose**를 모두 활성화했는지 확인하세요.

### `volumes_from`

`volumes_from`은 다른 서비스나 컨테이너의 모든 볼륨을 마운트합니다. 선택적으로 읽기 전용 접근 `ro`나 읽기-쓰기 `rw`를 지정할 수 있습니다. 접근 수준을 지정하지 않으면 읽기-쓰기 접근을 사용합니다.

`container:` 접두사를 사용해 Compose가 관리하지 않는 컨테이너의 볼륨을 마운트할 수도 있습니다.

```yaml
volumes_from:
  - service_name
  - service_name:ro
  - container:container_name
  - container:container_name:rw
```

### `working_dir`

`working_dir`은 Dockerfile의 `WORKDIR`처럼 이미지가 지정한 컨테이너의 작업 디렉터리를 재정의합니다.
