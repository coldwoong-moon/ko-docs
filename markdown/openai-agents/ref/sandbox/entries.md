<!-- 원문: https://openai.github.io/openai-agents-python/ref/sandbox/entries/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `Workspace entries`

<a id="agents.sandbox.entries"></a>

<a id="agents.sandbox.entries.artifacts.Dir"></a>

### `Dir` {#agents.sandbox.entries.Dir}

기반 클래스: `BaseEntry`

소스 코드: [`agents/sandbox/entries/artifacts.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/entries/artifacts.py#L60-L97)

<a id="agents.sandbox.entries.artifacts.File"></a>

### `File` {#agents.sandbox.entries.File}

기반 클래스: `BaseEntry`

소스 코드: [`agents/sandbox/entries/artifacts.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/entries/artifacts.py#L100-L112)

<a id="agents.sandbox.entries.artifacts.GitRepo"></a>

### `GitRepo` {#agents.sandbox.entries.GitRepo}

기반 클래스: `BaseEntry`

소스 코드: [`agents/sandbox/entries/artifacts.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/entries/artifacts.py#L779-L957)

<a id="agents.sandbox.entries.artifacts.LocalDir"></a>

### `LocalDir` {#agents.sandbox.entries.LocalDir}

기반 클래스: `BaseEntry`

소스 코드: [`agents/sandbox/entries/artifacts.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/entries/artifacts.py#L163-L776)

<a id="agents.sandbox.entries.artifacts.LocalFile"></a>

### `LocalFile` {#agents.sandbox.entries.LocalFile}

기반 클래스: `BaseEntry`

소스 코드: [`agents/sandbox/entries/artifacts.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/entries/artifacts.py#L115-L160)

<a id="agents.sandbox.entries.mounts.base.Mount"></a>

### `Mount` {#agents.sandbox.entries.Mount}

기반 클래스: `BaseEntry`

샌드박스 워크스페이스 안에 외부 저장소를 노출하는 매니페스트 항목입니다.

`Mount`는 전략과 무관한 마운트 메타데이터를 담고 수명 주기 동작을 `mount_strategy`에 위임합니다. 제공자 서브클래스는 무엇을 마운트할지 설명하고, 전략은 백엔드가 이를 어떻게 사용할 수 있게 할지 설명합니다.

소스 코드: [`agents/sandbox/entries/mounts/base.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/entries/mounts/base.py#L373-L566)

<a id="agents.sandbox.entries.mounts.base.Mount.model_post_init"></a>

#### `model_post_init` {#agents.sandbox.entries.Mount.model_post_init}

```python
model_post_init(context: object, /) -> None
```

마운트 메타데이터를 정규화하고 활성 전략이 이 마운트 타입에 맞는지 검증합니다.

소스 코드: [`agents/sandbox/entries/mounts/base.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/entries/mounts/base.py#L395-L428)

<a id="agents.sandbox.entries.mounts.base.Mount.in_container_adapter"></a>

#### `in_container_adapter` {#agents.sandbox.entries.Mount.in_container_adapter}

```python
in_container_adapter() -> InContainerMountAdapter
```

컨테이너 내 마운트 수명 주기를 위한 전략 어댑터를 반환합니다.

컨테이너 내 마운트를 지원하지 않는 Mount 서브클래스는 이 기본 미지원 구현을 상속합니다.

소스 코드: [`agents/sandbox/entries/mounts/base.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/entries/mounts/base.py#L430-L440)

<a id="agents.sandbox.entries.mounts.base.Mount.docker_volume_adapter"></a>

#### `docker_volume_adapter` {#agents.sandbox.entries.Mount.docker_volume_adapter}

```python
docker_volume_adapter() -> DockerVolumeMountAdapter
```

Docker 볼륨 수명 주기를 위한 전략 어댑터를 반환합니다.

소스 코드: [`agents/sandbox/entries/mounts/base.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/entries/mounts/base.py#L442-L445)

<a id="agents.sandbox.entries.mounts.base.Mount.apply"></a>

#### `apply` {#agents.sandbox.entries.Mount.apply}

`async`

```python
apply(
    session: BaseSandboxSession,
    dest: Path,
    base_dir: Path,
) -> list[MaterializedFile]
```

매니페스트 적용 과정에서 이 마운트를 활성화합니다.

컨테이너 내 전략은 여기에서 라이브 마운트 명령을 실행합니다. Docker 볼륨 전략은 백엔드가 세션 시작 전에 이를 연결하므로 의도적으로 아무 작업도 하지 않습니다.

소스 코드: [`agents/sandbox/entries/mounts/base.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/entries/mounts/base.py#L447-L473)

<a id="agents.sandbox.entries.mounts.base.Mount.unmount"></a>

#### `unmount` {#agents.sandbox.entries.Mount.unmount}

`async`

```python
unmount(session: BaseSandboxSession, dest: Path, base_dir: Path) -> None
```

매니페스트 해체를 위해 이 마운트를 비활성화합니다.

소스 코드: [`agents/sandbox/entries/mounts/base.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/entries/mounts/base.py#L475-L484)

<a id="agents.sandbox.entries.mounts.base.Mount.build_in_container_mount_config"></a>

#### `build_in_container_mount_config` {#agents.sandbox.entries.Mount.build_in_container_mount_config}

`async`

```python
build_in_container_mount_config(
    session: BaseSandboxSession,
    pattern: MountPattern,
    *,
    include_config_text: bool,
) -> MountPatternConfig | None
```

제공자 기반 컨테이너 내 마운트의 패턴 런타임 구성을 반환합니다.

소스 코드: [`agents/sandbox/entries/mounts/base.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/entries/mounts/base.py#L486-L496)

<a id="agents.sandbox.entries.mounts.base.Mount.supported_in_container_patterns"></a>

#### `supported_in_container_patterns` {#agents.sandbox.entries.Mount.supported_in_container_patterns}

```python
supported_in_container_patterns() -> tuple[builtins.type[MountPatternBase], ...]
```

`InContainerMountStrategy`가 받는 `MountPattern` 클래스를 반환합니다.

소스 코드: [`agents/sandbox/entries/mounts/base.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/entries/mounts/base.py#L498-L501)

<a id="agents.sandbox.entries.mounts.base.Mount.supported_docker_volume_drivers"></a>

#### `supported_docker_volume_drivers` {#agents.sandbox.entries.Mount.supported_docker_volume_drivers}

```python
supported_docker_volume_drivers() -> frozenset[str]
```

`DockerVolumeMountStrategy`가 받는 Docker 볼륨 드라이버 이름을 반환합니다.

소스 코드: [`agents/sandbox/entries/mounts/base.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/entries/mounts/base.py#L503-L506)

<a id="agents.sandbox.entries.mounts.base.Mount.build_docker_volume_driver_config"></a>

#### `build_docker_volume_driver_config` {#agents.sandbox.entries.Mount.build_docker_volume_driver_config}

```python
build_docker_volume_driver_config(
    strategy: DockerVolumeMountStrategy,
) -> tuple[str, dict[str, str], bool]
```

Docker 볼륨 마운트를 위한 Docker 볼륨 드라이버 튜플을 만듭니다.

Docker 볼륨을 지원하지 않는 Mount 서브클래스는 이 기본 미지원 구현을 상속합니다.

소스 코드: [`agents/sandbox/entries/mounts/base.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/entries/mounts/base.py#L508-L522)

<a id="agents.sandbox.entries.mounts.providers.azure_blob.AzureBlobMount"></a>

### `AzureBlobMount` {#agents.sandbox.entries.AzureBlobMount}

기반 클래스: `_ConfiguredMount`

소스 코드: [`agents/sandbox/entries/mounts/providers/azure_blob.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/entries/mounts/providers/azure_blob.py#L21-L104)

<a id="agents.sandbox.entries.mounts.providers.base._ConfiguredMount.in_container_adapter"></a>

#### `in_container_adapter` {#agents.sandbox.entries.AzureBlobMount.in_container_adapter}

```python
in_container_adapter() -> InContainerMountAdapter
```

내장 제공자 마운트에 패턴 기반 컨테이너 내 동작을 사용합니다.

소스 코드: [`agents/sandbox/entries/mounts/providers/base.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/entries/mounts/providers/base.py#L48-L51)

<a id="agents.sandbox.entries.mounts.providers.base._ConfiguredMount.docker_volume_adapter"></a>

#### `docker_volume_adapter` {#agents.sandbox.entries.AzureBlobMount.docker_volume_adapter}

```python
docker_volume_adapter() -> DockerVolumeMountAdapter
```

내장 제공자 마운트에 Docker 볼륨 드라이버 동작을 사용합니다.

소스 코드: [`agents/sandbox/entries/mounts/providers/base.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/entries/mounts/providers/base.py#L53-L56)

#### `model_post_init` {#agents.sandbox.entries.AzureBlobMount.model_post_init}

```python
model_post_init(context: object, /) -> None
```

마운트 메타데이터를 정규화하고 활성 전략이 이 마운트 타입에 맞는지 검증합니다.

소스 코드: [`agents/sandbox/entries/mounts/base.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/entries/mounts/base.py#L395-L428)

#### `apply` {#agents.sandbox.entries.AzureBlobMount.apply}

`async`

```python
apply(
    session: BaseSandboxSession,
    dest: Path,
    base_dir: Path,
) -> list[MaterializedFile]
```

매니페스트 적용 과정에서 이 마운트를 활성화합니다.

컨테이너 내 전략은 여기에서 라이브 마운트 명령을 실행합니다. Docker 볼륨 전략은 백엔드가 세션 시작 전에 이를 연결하므로 의도적으로 아무 작업도 하지 않습니다.

소스 코드: [`agents/sandbox/entries/mounts/base.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/entries/mounts/base.py#L447-L473)

#### `unmount` {#agents.sandbox.entries.AzureBlobMount.unmount}

`async`

```python
unmount(session: BaseSandboxSession, dest: Path, base_dir: Path) -> None
```

매니페스트 해체를 위해 이 마운트를 비활성화합니다.

소스 코드: [`agents/sandbox/entries/mounts/base.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/entries/mounts/base.py#L475-L484)

<a id="agents.sandbox.entries.mounts.providers.gcs.GCSMount"></a>

### `GCSMount` {#agents.sandbox.entries.GCSMount}

기반 클래스: `_ConfiguredMount`

소스 코드: [`agents/sandbox/entries/mounts/providers/gcs.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/entries/mounts/providers/gcs.py#L21-L186)

#### `in_container_adapter` {#agents.sandbox.entries.GCSMount.in_container_adapter}

```python
in_container_adapter() -> InContainerMountAdapter
```

내장 제공자 마운트에 패턴 기반 컨테이너 내 동작을 사용합니다.

소스 코드: [`agents/sandbox/entries/mounts/providers/base.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/entries/mounts/providers/base.py#L48-L51)

#### `docker_volume_adapter` {#agents.sandbox.entries.GCSMount.docker_volume_adapter}

```python
docker_volume_adapter() -> DockerVolumeMountAdapter
```

내장 제공자 마운트에 Docker 볼륨 드라이버 동작을 사용합니다.

소스 코드: [`agents/sandbox/entries/mounts/providers/base.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/entries/mounts/providers/base.py#L53-L56)

#### `model_post_init` {#agents.sandbox.entries.GCSMount.model_post_init}

```python
model_post_init(context: object, /) -> None
```

마운트 메타데이터를 정규화하고 활성 전략이 이 마운트 타입에 맞는지 검증합니다.

소스 코드: [`agents/sandbox/entries/mounts/base.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/entries/mounts/base.py#L395-L428)

#### `apply` {#agents.sandbox.entries.GCSMount.apply}

`async`

```python
apply(
    session: BaseSandboxSession,
    dest: Path,
    base_dir: Path,
) -> list[MaterializedFile]
```

매니페스트 적용 과정에서 이 마운트를 활성화합니다.

컨테이너 내 전략은 여기에서 라이브 마운트 명령을 실행합니다. Docker 볼륨 전략은 백엔드가 세션 시작 전에 이를 연결하므로 의도적으로 아무 작업도 하지 않습니다.

소스 코드: [`agents/sandbox/entries/mounts/base.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/entries/mounts/base.py#L447-L473)

#### `unmount` {#agents.sandbox.entries.GCSMount.unmount}

`async`

```python
unmount(session: BaseSandboxSession, dest: Path, base_dir: Path) -> None
```

매니페스트 해체를 위해 이 마운트를 비활성화합니다.

소스 코드: [`agents/sandbox/entries/mounts/base.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/entries/mounts/base.py#L475-L484)

<a id="agents.sandbox.entries.mounts.providers.r2.R2Mount"></a>

### `R2Mount` {#agents.sandbox.entries.R2Mount}

기반 클래스: `_ConfiguredMount`

소스 코드: [`agents/sandbox/entries/mounts/providers/r2.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/entries/mounts/providers/r2.py#L15-L100)

#### `in_container_adapter` {#agents.sandbox.entries.R2Mount.in_container_adapter}

```python
in_container_adapter() -> InContainerMountAdapter
```

내장 제공자 마운트에 패턴 기반 컨테이너 내 동작을 사용합니다.

소스 코드: [`agents/sandbox/entries/mounts/providers/base.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/entries/mounts/providers/base.py#L48-L51)

#### `docker_volume_adapter` {#agents.sandbox.entries.R2Mount.docker_volume_adapter}

```python
docker_volume_adapter() -> DockerVolumeMountAdapter
```

내장 제공자 마운트에 Docker 볼륨 드라이버 동작을 사용합니다.

소스 코드: [`agents/sandbox/entries/mounts/providers/base.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/entries/mounts/providers/base.py#L53-L56)

#### `model_post_init` {#agents.sandbox.entries.R2Mount.model_post_init}

```python
model_post_init(context: object, /) -> None
```

마운트 메타데이터를 정규화하고 활성 전략이 이 마운트 타입에 맞는지 검증합니다.

소스 코드: [`agents/sandbox/entries/mounts/base.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/entries/mounts/base.py#L395-L428)

#### `apply` {#agents.sandbox.entries.R2Mount.apply}

`async`

```python
apply(
    session: BaseSandboxSession,
    dest: Path,
    base_dir: Path,
) -> list[MaterializedFile]
```

매니페스트 적용 과정에서 이 마운트를 활성화합니다.

컨테이너 내 전략은 여기에서 라이브 마운트 명령을 실행합니다. Docker 볼륨 전략은 백엔드가 세션 시작 전에 이를 연결하므로 의도적으로 아무 작업도 하지 않습니다.

소스 코드: [`agents/sandbox/entries/mounts/base.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/entries/mounts/base.py#L447-L473)

#### `unmount` {#agents.sandbox.entries.R2Mount.unmount}

`async`

```python
unmount(session: BaseSandboxSession, dest: Path, base_dir: Path) -> None
```

매니페스트 해체를 위해 이 마운트를 비활성화합니다.

소스 코드: [`agents/sandbox/entries/mounts/base.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/entries/mounts/base.py#L475-L484)

<a id="agents.sandbox.entries.mounts.providers.s3.S3Mount"></a>

### `S3Mount` {#agents.sandbox.entries.S3Mount}

기반 클래스: `_ConfiguredMount`

소스 코드: [`agents/sandbox/entries/mounts/providers/s3.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/entries/mounts/providers/s3.py#L21-L133)

#### `in_container_adapter` {#agents.sandbox.entries.S3Mount.in_container_adapter}

```python
in_container_adapter() -> InContainerMountAdapter
```

내장 제공자 마운트에 패턴 기반 컨테이너 내 동작을 사용합니다.

소스 코드: [`agents/sandbox/entries/mounts/providers/base.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/entries/mounts/providers/base.py#L48-L51)

#### `docker_volume_adapter` {#agents.sandbox.entries.S3Mount.docker_volume_adapter}

```python
docker_volume_adapter() -> DockerVolumeMountAdapter
```

내장 제공자 마운트에 Docker 볼륨 드라이버 동작을 사용합니다.

소스 코드: [`agents/sandbox/entries/mounts/providers/base.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/entries/mounts/providers/base.py#L53-L56)

#### `model_post_init` {#agents.sandbox.entries.S3Mount.model_post_init}

```python
model_post_init(context: object, /) -> None
```

마운트 메타데이터를 정규화하고 활성 전략이 이 마운트 타입에 맞는지 검증합니다.

소스 코드: [`agents/sandbox/entries/mounts/base.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/entries/mounts/base.py#L395-L428)

#### `apply` {#agents.sandbox.entries.S3Mount.apply}

`async`

```python
apply(
    session: BaseSandboxSession,
    dest: Path,
    base_dir: Path,
) -> list[MaterializedFile]
```

매니페스트 적용 과정에서 이 마운트를 활성화합니다.

컨테이너 내 전략은 여기에서 라이브 마운트 명령을 실행합니다. Docker 볼륨 전략은 백엔드가 세션 시작 전에 이를 연결하므로 의도적으로 아무 작업도 하지 않습니다.

소스 코드: [`agents/sandbox/entries/mounts/base.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/entries/mounts/base.py#L447-L473)

#### `unmount` {#agents.sandbox.entries.S3Mount.unmount}

`async`

```python
unmount(session: BaseSandboxSession, dest: Path, base_dir: Path) -> None
```

매니페스트 해체를 위해 이 마운트를 비활성화합니다.

소스 코드: [`agents/sandbox/entries/mounts/base.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/entries/mounts/base.py#L475-L484)

<a id="agents.sandbox.entries.mounts.providers.s3_files.S3FilesMount"></a>

### `S3FilesMount` {#agents.sandbox.entries.S3FilesMount}

기반 클래스: `_ConfiguredMount`

기존 Amazon S3 Files 파일 시스템을 샌드박스 안에 마운트합니다.

S3 Files는 Linux `s3files` 파일 시스템 타입으로 마운트되는 S3 파일 시스템을 통해 S3 버킷의 객체를 노출합니다. AWS는 https://docs.aws.amazon.com/AmazonS3/latest/userguide/s3-files-mounting.html 에서 마운트 헬퍼를 설명합니다.

이 마운트는 S3 Files 파일 시스템, 마운트 대상, VPC 또는 버킷 구성을 만들지 않습니다. 이러한 리소스가 이미 존재하고, S3 Files 마운트 대상에 도달할 수 있는 곳에서 샌드박스 컨테이너가 실행된다고 가정합니다. 실제로는 S3 Files 파일 시스템의 VPC/AZ에 있는 마운트 대상에 네트워크로 접근할 수 있는 인프라에서 컨테이너를 실행하고, 컨테이너의 AWS 환경에서 파일 시스템 리전을 알아낼 수 없는 경우 이를 전달하세요. 마운트 시점에 선택된 `S3FilesMountPattern`은 `file_system_id`를 장치로, 선택적 `subpath`를 파일 시스템 하위 디렉터리로, 그리고 `mount_target_ip`, `access_point`, `region`, `extra_options` 같은 제공된 마운트 헬퍼 옵션을 사용하여 샌드박스 안에서 `mount -t s3files`를 실행합니다.

소스 코드: [`agents/sandbox/entries/mounts/providers/s3_files.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/entries/mounts/providers/s3_files.py#L21-L74)

#### `in_container_adapter` {#agents.sandbox.entries.S3FilesMount.in_container_adapter}

```python
in_container_adapter() -> InContainerMountAdapter
```

내장 제공자 마운트에 패턴 기반 컨테이너 내 동작을 사용합니다.

소스 코드: [`agents/sandbox/entries/mounts/providers/base.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/entries/mounts/providers/base.py#L48-L51)

#### `docker_volume_adapter` {#agents.sandbox.entries.S3FilesMount.docker_volume_adapter}

```python
docker_volume_adapter() -> DockerVolumeMountAdapter
```

내장 제공자 마운트에 Docker 볼륨 드라이버 동작을 사용합니다.

소스 코드: [`agents/sandbox/entries/mounts/providers/base.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/entries/mounts/providers/base.py#L53-L56)

#### `model_post_init` {#agents.sandbox.entries.S3FilesMount.model_post_init}

```python
model_post_init(context: object, /) -> None
```

마운트 메타데이터를 정규화하고 활성 전략이 이 마운트 타입에 맞는지 검증합니다.

소스 코드: [`agents/sandbox/entries/mounts/base.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/entries/mounts/base.py#L395-L428)

#### `apply` {#agents.sandbox.entries.S3FilesMount.apply}

`async`

```python
apply(
    session: BaseSandboxSession,
    dest: Path,
    base_dir: Path,
) -> list[MaterializedFile]
```

매니페스트 적용 과정에서 이 마운트를 활성화합니다.

컨테이너 내 전략은 여기에서 라이브 마운트 명령을 실행합니다. Docker 볼륨 전략은 백엔드가 세션 시작 전에 이를 연결하므로 의도적으로 아무 작업도 하지 않습니다.

소스 코드: [`agents/sandbox/entries/mounts/base.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/entries/mounts/base.py#L447-L473)

#### `unmount` {#agents.sandbox.entries.S3FilesMount.unmount}

`async`

```python
unmount(session: BaseSandboxSession, dest: Path, base_dir: Path) -> None
```

매니페스트 해체를 위해 이 마운트를 비활성화합니다.

소스 코드: [`agents/sandbox/entries/mounts/base.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/entries/mounts/base.py#L475-L484)

#### `supported_docker_volume_drivers` {#agents.sandbox.entries.S3FilesMount.supported_docker_volume_drivers}

```python
supported_docker_volume_drivers() -> frozenset[str]
```

`DockerVolumeMountStrategy`가 받는 Docker 볼륨 드라이버 이름을 반환합니다.

소스 코드: [`agents/sandbox/entries/mounts/base.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/entries/mounts/base.py#L503-L506)

#### `build_docker_volume_driver_config` {#agents.sandbox.entries.S3FilesMount.build_docker_volume_driver_config}

```python
build_docker_volume_driver_config(
    strategy: DockerVolumeMountStrategy,
) -> tuple[str, dict[str, str], bool]
```

Docker 볼륨 마운트를 위한 Docker 볼륨 드라이버 튜플을 만듭니다.

Docker 볼륨을 지원하지 않는 Mount 서브클래스는 이 기본 미지원 구현을 상속합니다.

소스 코드: [`agents/sandbox/entries/mounts/base.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/entries/mounts/base.py#L508-L522)

<a id="agents.sandbox.entries.mounts.providers.box.BoxMount"></a>

### `BoxMount` {#agents.sandbox.entries.BoxMount}

기반 클래스: `_ConfiguredMount`

rclone을 사용하여 Box 폴더를 마운트합니다.

Box의 JWT 설정 가이드(https://developer.box.com/guides/authentication/jwt/jwt-setup/)와 rclone의 Box 가이드(https://rclone.org/box/)를 참고하세요. 비대화형 마운트에는 발급된 `token` 또는 `access_token`이 필요합니다.

소스 코드: [`agents/sandbox/entries/mounts/providers/box.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/entries/mounts/providers/box.py#L15-L126)

#### `in_container_adapter` {#agents.sandbox.entries.BoxMount.in_container_adapter}

```python
in_container_adapter() -> InContainerMountAdapter
```

내장 제공자 마운트에 패턴 기반 컨테이너 내 동작을 사용합니다.

소스 코드: [`agents/sandbox/entries/mounts/providers/base.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/entries/mounts/providers/base.py#L48-L51)

#### `docker_volume_adapter` {#agents.sandbox.entries.BoxMount.docker_volume_adapter}

```python
docker_volume_adapter() -> DockerVolumeMountAdapter
```

내장 제공자 마운트에 Docker 볼륨 드라이버 동작을 사용합니다.

소스 코드: [`agents/sandbox/entries/mounts/providers/base.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/entries/mounts/providers/base.py#L53-L56)

#### `model_post_init` {#agents.sandbox.entries.BoxMount.model_post_init}

```python
model_post_init(context: object, /) -> None
```

마운트 메타데이터를 정규화하고 활성 전략이 이 마운트 타입에 맞는지 검증합니다.

소스 코드: [`agents/sandbox/entries/mounts/base.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/entries/mounts/base.py#L395-L428)

#### `apply` {#agents.sandbox.entries.BoxMount.apply}

`async`

```python
apply(
    session: BaseSandboxSession,
    dest: Path,
    base_dir: Path,
) -> list[MaterializedFile]
```

매니페스트 적용 과정에서 이 마운트를 활성화합니다.

컨테이너 내 전략은 여기에서 라이브 마운트 명령을 실행합니다. Docker 볼륨 전략은 백엔드가 세션 시작 전에 이를 연결하므로 의도적으로 아무 작업도 하지 않습니다.

소스 코드: [`agents/sandbox/entries/mounts/base.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/entries/mounts/base.py#L447-L473)

#### `unmount` {#agents.sandbox.entries.BoxMount.unmount}

`async`

```python
unmount(session: BaseSandboxSession, dest: Path, base_dir: Path) -> None
```

매니페스트 해체를 위해 이 마운트를 비활성화합니다.

소스 코드: [`agents/sandbox/entries/mounts/base.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/entries/mounts/base.py#L475-L484)

