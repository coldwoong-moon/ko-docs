<!-- 원문: https://docs.docker.com/engine/deprecated/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 사용 중단된 Docker Engine 기능

이 페이지는 Engine에서 사용 중단된 기능의 개요를 제공합니다. 패키징과 지원되는 (Linux) 배포판의 변경 사항은 포함하지 않습니다. Linux 배포판의 지원 종료에 대해 알아보려면 [릴리스 노트](https://docs.docker.com/engine/release-notes/)를 참고하세요.

## 기능 사용 중단 정책

Docker가 변경됨에 따라 기존 기능을 제거하거나 새로운 기능으로 대체해야 할 때가 있습니다. 기존 기능은 제거되기 전에 문서에 "deprecated"(사용 중단)로 표시되며, 달리 명시하지 않는 한 적어도 한 번의 안정 릴리스 동안 Docker에 남아 있습니다. 그 이후에는 제거될 수 있습니다.

사용자는 릴리스마다 사용 중단된 기능 목록을 확인하고, 가능한 한 빨리 해당 기능에서 벗어나 (해당하는 경우) 대체 기능으로 마이그레이션할 계획을 세워야 합니다.

## 사용 중단된 엔진 기능

다음 표는 사용 중단된 기능의 현재 상태에 대한 개요를 제공합니다.

- **사용 중단**: 기능이 "deprecated"로 표시되어 더 이상 사용하지 않아야 합니다.

    이 기능은 향후 릴리스에서 제거되거나, 비활성화되거나, 동작이 변경될 수 있습니다. *"사용 중단"* 열에는 기능이 사용 중단으로 표시된 릴리스가, *"제거"* 열에는 기능이 제거될 잠정 릴리스가 표시됩니다. *"제거"* 열에 릴리스가 없으면 아직 릴리스가 결정되지 않은 것입니다.

- **제거됨**: 기능이 제거되었거나, 비활성화되었거나, 숨겨졌습니다.

    자세한 내용은 링크된 절을 참고하세요. 일부 기능은 "소프트" 사용 중단 상태입니다. 즉, 하위 호환성을 위해, 그리고 사용자가 대안으로 마이그레이션할 수 있도록 계속 작동합니다. 이러한 경우 경고가 출력될 수 있으며, 사용자는 이 기능에 의존하지 않아야 합니다.

| 상태     | 기능                                                                                                                            | 사용 중단 | 제거 |
|------------|------------------------------------------------------------------------------------------------------------------------------------|------------|--------|
| 사용 중단 | [cgroup v1 지원](#support-for-cgroup-v1)                                                                                    | v29.0      | -      |
| 사용 중단 | [`--pause` 옵션(`docker commit`)](#--pause-option-on-docker-commit)                                                            | v29.0      | v30.0  |
| 사용 중단 | [레거시 링크 환경 변수](#legacy-links-environment-variables)                                                          | v28.4      | v30.0  |
| 사용 중단 | [TLS 플래그의 따옴표로 묶인 값에 대한 특별 처리](#special-handling-for-quoted-values-for-tls-flags)                              | v28.4      | v29.0  |
| 사용 중단 | [inspect API의 이미지 Config에 있는 빈/nil 필드](#emptynil-fields-in-image-config-from-inspect-api)                             | v28.3      | v29.0  |
| 사용 중단 | [배포 불가 아티팩트 푸시를 위한 구성](#configuration-for-pushing-non-distributable-artifacts)                   | v28.0      | v29.0  |
| 사용 중단 | [`--time` 옵션(`docker stop` 및 `docker restart`)](#--time-option-on-docker-stop-and-docker-restart)                          | v28.0      | -      |
| 제거됨    | [이미지 inspect의 비표준 필드](#non-standard-fields-in-image-inspect)                                                      | v27.0      | v28.2  |
| 제거됨    | [API CORS 헤더](#api-cors-headers)                                                                                              | v27.0      | v28.0  |
| 제거됨    | [Graphdriver 플러그인(실험적)](#graphdriver-plugins-experimental)                                                            | v27.0      | v28.0  |
| 사용 중단 | [인증되지 않은 TCP 연결](#unauthenticated-tcp-connections)                                                                | v26.0      | v28.0  |
| 제거됨    | [이미지 inspect의 `Container` 및 `ContainerConfig` 필드](#container-and-containerconfig-fields-in-image-inspect)                | v25.0      | v26.0  |
| 제거됨    | [레거시 API 버전 사용 중단](#deprecate-legacy-api-versions)                                                                    | v25.0      | v26.0  |
| 제거됨    | [네트워크 Aliases 필드의 컨테이너 짧은 ID](#container-short-id-in-network-aliases-field)                                        | v25.0      | v26.0  |
| 제거됨    | [마운트 `bind-nonrecursive` 옵션](#mount-bind-nonrecursive-option)                                                                | v25.0      | v29.0  |
| 제거됨    | [IsAutomated 필드 및 `is-automated` 필터(`docker search`)](#isautomated-field-and-is-automated-filter-on-docker-search)     | v25.0      | v28.2  |
| 제거됨    | [logentries 로깅 드라이버](#logentries-logging-driver)                                                                            | v24.0      | v25.0  |
| 제거됨    | [데몬의 OOM 점수 조정](#oom-score-adjust-for-the-daemon)                                                                | v24.0      | v25.0  |
| 제거됨    | [BuildKit 빌드 정보](#buildkit-build-information)                                                                          | v23.0      | v24.0  |
| 사용 중단 | [Linux 이미지용 레거시 빌더](#legacy-builder-for-linux-images)                                                                | v23.0      | -      |
| 사용 중단 | [레거시 빌더 폴백](#legacy-builder-fallback)                                                                                | v23.0      | -      |
| 제거됨    | [CentOS 7 및 RHEL 7의 Btrfs 스토리지 드라이버](#btrfs-storage-driver-on-centos-7-and-rhel-7)                                        | v20.10     | v23.0  |
| 제거됨    | [암호화된 TLS 개인 키 지원](#support-for-encrypted-tls-private-keys)                                                  | v20.10     | v23.0  |
| 제거됨    | [Kubernetes 스택 및 컨텍스트 지원](#kubernetes-stack-and-context-support)                                                      | v20.10     | v23.0  |
| 제거됨    | [규격을 준수하지 않는 이미지 레지스트리에서 이미지 풀](#pulling-images-from-non-compliant-image-registries)                          | v20.10     | v28.2  |
| 제거됨    | [Windows의 Linux 컨테이너(LCOW)](#linux-containers-on-windows-lcow-experimental)                                               | v20.10     | v23.0  |
| 사용 중단 | [cgroups v1의 BLKIO 가중치 옵션](#blkio-weight-options-with-cgroups-v1)                                                      | v20.10     | -      |
| 제거됨    | [커널 메모리 제한](#kernel-memory-limit)                                                                                        | v20.10     | v23.0  |
| 제거됨    | [외부 키/값 저장소를 사용하는 클래식 Swarm 및 오버레이 네트워크](#classic-swarm-and-overlay-networks-using-cluster-store)      | v20.10     | v23.0  |
| 제거됨    | [인증용 레거시 `~/.dockercfg` 구성 파일 지원](#support-for-legacy-dockercfg-configuration-files)   | v20.10     | v23.0  |
| 사용 중단 | [CLI 플러그인 지원](#cli-plugins-support)                                                                                        | v20.10     | -      |
| 사용 중단 | [Dockerfile 레거시 `ENV name value` 구문](#dockerfile-legacy-env-name-value-syntax)                                              | v20.10     | -      |
| 제거됨    | [`docker build --stream` 플래그(실험적)](#docker-build---stream-flag-experimental)                                            | v20.10     | v20.10 |
| 제거됨    | [`fluentd-async-connect` 로그 옵션](#fluentd-async-connect-log-opt)                                                                  | v20.10     | v28.0  |
| 제거됨    | [실험적 CLI 기능의 구성 옵션](#configuration-options-for-experimental-cli-features)                        | v19.03     | v23.0  |
| 제거됨    | [이미지 매니페스트 v2 스키마 1을 사용한 푸시 및 풀](#pushing-and-pulling-with-image-manifest-v2-schema-1)                        | v19.03     | v28.2  |
| 제거됨    | [`docker engine` 하위 명령](#docker-engine-subcommands)                                                                          | v19.03     | v20.10 |
| 제거됨    | [최상위 `docker deploy` 하위 명령(실험적)](#top-level-docker-deploy-subcommand-experimental)                            | v19.03     | v20.10 |
| 제거됨    | ["dab" 파일을 사용하는 `docker stack deploy`(실험적)](#docker-stack-deploy-using-dab-files-experimental)                        | v19.03     | v20.10 |
| 제거됨    | [`overlay2.override_kernel_check` 스토리지 옵션 지원](#support-for-the-overlay2override_kernel_check-storage-option)   | v19.03     | v24.0  |
| 제거됨    | [AuFS 스토리지 드라이버](#aufs-storage-driver)                                                                                        | v19.03     | v24.0  |
| 제거됨    | [레거시 "overlay" 스토리지 드라이버](#legacy-overlay-storage-driver)                                                                  | v18.09     | v24.0  |
| 제거됨    | [Device mapper 스토리지 드라이버](#device-mapper-storage-driver)                                                                      | v18.09     | v25.0  |
| 제거됨    | [엔진 레이블에서 예약된 네임스페이스 사용](#use-of-reserved-namespaces-in-engine-labels)                                        | v18.06     | v20.10 |
| 제거됨    | [`--disable-legacy-registry` 재정의 데몬 옵션](#--disable-legacy-registry-override-daemon-option)                            | v17.12     | v19.03 |
| 제거됨    | [V1 레지스트리와의 상호 작용](#interacting-with-v1-registries)                                                                  | v17.06     | v17.12 |
| 제거됨    | [기본값으로서의 비동기 `service create` 및 `service update`](#asynchronous-service-create-and-service-update-as-default)        | v17.05     | v17.10 |
| 제거됨    | [`-g` 및 `--graph` 플래그(`dockerd`)](#-g-and---graph-flags-on-dockerd)                                                          | v17.05     | v23.0  |
| 사용 중단 | [NetworkSettings의 최상위 네트워크 속성](#top-level-network-properties-in-networksettings)                                | v1.13      | v17.12 |
| 제거됨    | [`filter` 옵션(`/images/json` 엔드포인트)](#filter-option-for-imagesjson-endpoint)                                              | v1.13      | v20.10 |
| 제거됨    | [`repository:shortid` 이미지 참조](#repositoryshortid-image-references)                                                       | v1.13      | v17.12 |
| 제거됨    | [`docker daemon` 하위 명령](#docker-daemon-subcommand)                                                                            | v1.13      | v17.12 |
| 제거됨    | [엔진 레이블에서 값이 충돌하는 중복 키](#duplicate-keys-with-conflicting-values-in-engine-labels)                | v1.13      | v17.12 |
| 사용 중단 | [Dockerfile의 `MAINTAINER`](#maintainer-in-dockerfile)                                                                            | v1.13      | -      |
| 사용 중단 | [버전이 없는 API 호출](#api-calls-without-a-version)                                                                        | v1.13      | v17.12 |
| 제거됨    | [overlay/overlay2에서 `d_type`을 지원하지 않는 기반 파일 시스템](#backing-filesystem-without-d_type-support-for-overlayoverlay2) | v1.13      | v17.12 |
| 제거됨    | [`--automated` 및 `--stars` 플래그(`docker search`)](#--automated-and---stars-flags-on-docker-search)                            | v1.12      | v20.10 |
| 사용 중단 | [`-h` 단축 옵션(`--help`)](#-h-shorthand-for---help)                                                                            | v1.12      | v17.09 |
| 제거됨    | [`-e` 및 `--email` 플래그(`docker login`)](#-e-and---email-flags-on-docker-login)                                                | v1.11      | v17.06 |
| 사용 중단 | [구분자(`:`): `--security-opt` 플래그(`docker run`)](#separator--of---security-opt-flag-on-docker-run)                       | v1.11      | v17.06 |
| 사용 중단 | [기본 브리지 네트워크의 링크](#links-on-the-default-bridge-network)                                                        | v1.10      | -      |
| 사용 중단 | [API의 모호한 이벤트 필드](#ambiguous-event-fields-in-api)                                                                    | v1.10      | -      |
| 제거됨    | [`-f` 플래그(`docker tag`)](#-f-flag-on-docker-tag)                                                                                | v1.10      | v1.12  |
| 제거됨    | [API 컨테이너 시작 시 HostConfig](#hostconfig-at-api-container-start)                                                            | v1.10      | v1.12  |
| 제거됨    | [`--before` 및 `--since` 플래그(`docker ps`)](#--before-and---since-flags-on-docker-ps)                                          | v1.10      | v1.12  |
| 제거됨    | [드라이버별 로그 태그](#driver-specific-log-tags)                                                                              | v1.9       | v1.12  |
| 제거됨    | [Docker Content Trust `ENV` 암호문 변수 이름 변경](#docker-content-trust-env-passphrase-variables-name-change)          | v1.9       | v1.12  |
| 제거됨    | [`/containers/(id or name)/copy` 엔드포인트](#containersid-or-namecopy-endpoint)                                                     | v1.8       | v1.12  |
| 제거됨    | [LXC 내장 exec 드라이버](#lxc-built-in-exec-driver)                                                                              | v1.8       | v1.10  |
| 제거됨    | [이전 명령줄 옵션](#old-command-line-options)                                                                              | v1.8       | v1.10  |
| 제거됨    | [`--api-enable-cors` 플래그(`dockerd`)](#--api-enable-cors-flag-on-dockerd)                                                        | v1.6       | v17.09 |
| 제거됨    | [`--run` 플래그(`docker commit`)](#--run-flag-on-docker-commit)                                                                    | v0.10      | v1.13  |
| 제거됨    | [`docker import`의 세 인수 형식](#three-arguments-form-in-docker-import)                                                  | v0.6.7     | v1.12  |

### cgroup v1 지원

**사용 중단된 릴리스: v29.0**

cgroup v1 지원은 v29.0 릴리스에서 사용 중단되었지만 2029년 5월까지 계속 지원됩니다. 2029년 5월의 최신 릴리스가 반드시 cgroup v1을 지원하는 것은 아닐 수 있지만, cgroup v1을 지원하는 유지 관리 브랜치가 적어도 하나는 있을 것입니다.

현재 사용 중인 cgroup 버전은 `docker info` 명령을 실행하여 확인할 수 있습니다.

```console
$ docker info
<...>
Server:
 <...>
 Cgroup Version: 2
 <...>
```

### `--pause` 옵션(`docker commit`) {#--pause-option-on-docker-commit}

**사용 중단된 릴리스: v29.0**

**제거 예정 릴리스: v30.0**

`--pause` 옵션은 일관되지 않은 상태의 컨테이너를 커밋하는 것을 방지하기 위해 Docker v1.1.0부터 기본적으로 활성화되어 있지만, `--pause=false` 옵션을 설정하여 비활성화할 수 있습니다. docker CLI v29.0에서는 이 플래그가 `--no-pause` 플래그로 대체되었습니다. `--pause` 옵션은 v29.0 릴리스에서 여전히 작동하며 사용 중단 경고를 출력하지만, docker CLI v30에서 제거될 예정입니다.

### 레거시 링크 환경 변수

**사용 중단된 릴리스: v28.4**

**기본적으로 비활성화된 릴리스: v29.0**

**제거 예정 릴리스: v30.0**

기본 브리지 네트워크에 연결된 컨테이너는 (예를 들어 CLI에서 `--links`를 사용하여) "레거시 링크"를 지정해 해당 네트워크에 연결된 다른 컨테이너에 접근할 수 있습니다. 링크하는 컨테이너(즉, `--links`로 생성된 컨테이너)에는 링크된 컨테이너의 IP 주소와 포트 매핑을 지정하는 환경 변수가 자동으로 설정됩니다. 그러나 이러한 환경 변수에는 링크된 컨테이너의 이름이 접두사로 붙어 실용적이지 않습니다.

Docker v29.0부터 이러한 환경 변수는 더 이상 기본적으로 설정되지 않습니다. 여전히 이 변수에 의존하는 사용자는 환경 변수 `DOCKER_KEEP_DEPRECATED_LEGACY_LINKS_ENV_VARS=1`을 설정하여 Docker Engine을 시작할 수 있습니다.

레거시 링크 환경 변수와 `DOCKER_KEEP_DEPRECATED_LEGACY_LINKS_ENV_VARS`에 대한 지원은 Docker Engine v30.0에서 제거될 예정입니다.

### TLS 플래그의 따옴표로 묶인 값에 대한 특별 처리

**사용 중단된 릴리스: v28.4**

**제거 예정 릴리스: v29.0**

`--tlscacert`, `--tlscert`, `--tlskey` 명령줄 플래그는 따옴표(`"` 또는 `'`)로 묶인 값을 비표준 방식으로 처리했습니다. 일반적으로 따옴표는 셸이 처리합니다. 예를 들어 다음 예에서는 셸이 값을 `docker` CLI에 전달하기 전에 따옴표를 처리합니다.

```console
docker --some-option "some-value-in-quotes" ...
```

그러나 등호(`=`)를 사용하여 값을 전달하면 이러한 처리가 이루어지지 않고 값이 따옴표를 포함한 채로 처리될 수 있습니다.

```console
docker --some-option="some-value-in-quotes" ...
```

이는 `docker-machine config` 출력의 일부로 이 형식을 사용하던 "Docker Machine"에서 문제를 일으켰고, CLI에는 이러한 플래그에 대한 특별한 비표준 처리가 포함되었습니다.

Docker Machine은 지원이 종료(EOL)되었고, 이 특별 처리로 인해 플래그 값의 처리가 다른 플래그와 일관되지 않게 되었으므로 이 동작은 사용 중단되었습니다. 이 동작에 의존하는 사용자는 위의 예와 같이 플래그와 값 사이에 공백을 사용하여 따옴표로 묶인 값을 지정하는 것이 좋습니다.

### inspect API의 이미지 Config에 있는 빈/nil 필드

**사용 중단된 릴리스: v28.3**

**제거 예정 릴리스: v29.0**

`docker image inspect`(및 `GET /images/{name}/json` API 엔드포인트)가 반환하는 `Config` 필드에는 현재 특정 필드가 비어 있거나 nil인 경우에도 포함됩니다. Docker v29.0부터 다음 필드는 비어 있거나 기본값을 포함하는 경우 API 응답에서 생략됩니다.

- `Cmd`
- `Entrypoint`
- `Env`
- `Labels`
- `OnBuild`
- `User`
- `Volumes`
- `WorkingDir`

이미지 inspect API를 사용하는 애플리케이션은 이러한 필드가 없는 경우를 문제없이 처리하도록 업데이트하여, 누락된 필드를 기본값/빈 값을 가진 것으로 취급해야 합니다.

Docker v29.0에 해당하는 API 버전에서는 이러한 필드가 비어 있으면 생략됩니다. 하위 호환성을 위해, 이전 API 버전을 요청하는 클라이언트를 사용하는 경우에는 계속 포함됩니다.

### 배포 불가 아티팩트 푸시를 위한 구성

**사용 중단된 릴리스: v28.0**

**제거 예정 릴리스: v29.0**

배포 불가 아티팩트(외부 레이어(foreign layer)라고도 함)는 EULA에 따라 Microsoft가 호스팅하는 레지스트리 외의 레지스트리를 통해 레이어를 배포할 수 없었던 Windows 이미지를 수용하기 위해 docker v1.12에서 도입되었습니다. 외부/배포 불가 레이어의 개념은 [oci#233]에서 OCI 배포 사양에 채택되었습니다. 이후 이러한 제한이 완화되어 비공개 레지스트리를 통해 이러한 이미지를 배포할 수 있게 되었고, 이를 위한 구성이 Docker v17.0.6.0에 추가되었습니다.

2022년에 Microsoft는 EULA를 업데이트하고 [이러한 제한을 제거][msft-3645201]했으며, 이어서 OCI 배포 사양은 [oci#965]에서 외부 레이어를 사용 중단했습니다. 2023년에 Microsoft는 자사 이미지에서 [외부 데이터 레이어의 사용을 제거][msft-3846833]하여 이 기능은 더 이상 쓸모가 없게 되었습니다.

Docker v28.0은 `--allow-nondistributable-artifacts` 데몬 플래그와 `daemon.json`의 해당 `allow-nondistributable-artifacts` 필드를 사용 중단합니다. 둘 중 어느 옵션을 설정해도 더 이상 효과가 없지만, 사용 중단을 알리기 위해 사용 중단 경고 로그가 추가됩니다. 이 경고는 Docker v29.0에서 오류로 바뀔 예정입니다.

따라서 현재 이러한 옵션을 사용하는 사용자는 Docker v29.0으로 업그레이드할 때 데몬이 시작되지 못하는 일을 막기 위해 구성에서 이 옵션을 제거하는 것이 좋습니다.

`GET /info` API 응답의 `RegistryConfig`에 있는 `AllowNondistributableArtifactsCIDRs` 및 `AllowNondistributableArtifactsHostnames` 필드도 사용 중단되었습니다. API 버전 v1.48 이하에서는 필드가 여전히 응답에 포함되지만 항상 `null`입니다. API 버전 v1.49 이상에서는 필드가 완전히 생략됩니다.

[oci#233]: <https://github.com/opencontainers/image-spec/pull/233>
[oci#965]: <https://github.com/opencontainers/image-spec/pull/965>
[msft-3645201]: <https://techcommunity.microsoft.com/blog/containers/announcing-windows-container-base-image-redistribution-rights-change/3645201>
[msft-3846833]: <https://techcommunity.microsoft.com/blog/containers/announcing-removal-of-foreign-layers-from-windows-container-images/3846833>

### `--time` 옵션(`docker stop` 및 `docker restart`) {#--time-option-on-docker-stop-and-docker-restart}

**사용 중단된 릴리스: v28.0**

`docker stop`, `docker container stop`, `docker restart`, `docker container restart` 명령의 `--time` 옵션은 타임아웃 옵션의 다른 용례와 일관성을 유지하기 위해 `--timeout`으로 이름이 변경되었습니다. `--time` 옵션은 이제 사용 중단되어 숨겨졌지만 하위 호환성을 위해 계속 작동합니다. 사용자는 대신 `--timeout` 옵션을 사용하도록 마이그레이션하는 것이 좋습니다.

### 이미지 inspect의 비표준 필드

**사용 중단된 릴리스: v27.0**

**제거된 릴리스: v28.2**

`docker image inspect`에 표시되는(그리고 `GET /images/{name}/json` API 엔드포인트가 반환하는) `Config` 필드는 이미지 구성의 일부가 아니며 [Docker image specification]과 [OCI image specification]의 일부도 아닌 추가 필드를 반환합니다.

이러한 필드는 설정되는 일이 없지만(항상 해당 타입의 기본값을 반환함), 비어 있을 때도 응답에서 생략되지 않습니다. 이러한 필드는 이미지 구성 응답의 일부로 의도된 것이 아니므로 사용 중단되었으며, 다음 릴리스에서 API에서 제거될 예정입니다.

다음 필드는 기반 이미지의 `Config` 필드에 속하지 않으며, v28.2에 해당하는 API v1.50 이상의 API 응답에서 제거되었습니다. 이전 API 버전을 사용하는 클라이언트를 사용하는 경우에는 계속 포함됩니다.

- `Hostname`
- `Domainname`
- `AttachStdin`
- `AttachStdout`
- `AttachStderr`
- `Tty`
- `OpenStdin`
- `StdinOnce`
- `Image`
- `NetworkDisabled`(이전 API 버전에서는 설정되지 않으면 생략됨)
- `MacAddress`(이전 API 버전에서는 설정되지 않으면 생략됨)
- `StopTimeout`(이전 API 버전에서는 설정되지 않으면 생략됨)

[Docker image specification]: <https://github.com/moby/docker-image-spec/blob/v1.3.1/specs-go/v1/image.go#L19-L32>
[OCI image specification]: <https://github.com/opencontainers/image-spec/blob/v1.1.0/specs-go/v1/config.go#L24-L62>

### Graphdriver 플러그인(실험적)

**사용 중단된 릴리스**: v27.0**.

**기본적으로 비활성화된 릴리스: v27.0**

**제거 예정 릴리스: v28.0**

[Graphdriver 플러그인](https://github.com/docker/cli/blob/v26.1.4/docs/extend/plugins_graphdriver.md)은 이미지와 컨테이너를 저장하기 위한 사용자 지정 스토리지 드라이버로 Docker Engine을 확장할 수 있게 해 주는 실험적 기능이었습니다. 이 기능은 처음 도입된 이후 유지 관리되지 않았습니다.

graphdriver 플러그인 지원은 v27.0에서 기본적으로 비활성화되었고 v28.0에서 제거되었습니다. 이 기능의 사용자는 대신 [containerd 이미지 저장소](storage/containerd.md)와 사용자 지정 [스냅샷터](https://github.com/containerd/containerd/tree/v1.7.18/docs/snapshotters)를 사용하도록 Docker Engine을 구성하는 것이 좋습니다.

### API CORS 헤더

**사용 중단된 릴리스: v27.0**

**기본적으로 비활성화된 릴리스: v27.0**

**제거된 릴리스: v28.0**

Docker 데몬의 `api-cors-header` 구성 옵션은 안전하지 않으므로 사용 중단되었으며 제거될 예정입니다. 이 옵션을 잘못 설정하면 데몬이 인증되지 않은 교차 출처 요청을 받아들일 여지가 생길 수 있습니다.

Docker Engine v27.0에서는 이 플래그를 여전히 설정할 수 있지만, 환경 변수 `DOCKERD_DEPRECATED_CORS_HEADER`도 비어 있지 않은 값으로 설정하지 않으면 아무 효과가 없습니다.

이 플래그는 v28.0에서 완전히 제거되었습니다.

이는 브라우저에서 Docker API에 접근하기 위해 이 옵션에 의존하는 권한 부여 플러그인 및 기타 프로그램에 대한 호환성이 깨지는 변경입니다. 브라우저를 통해 API에 접근해야 한다면 리버스 프록시를 사용하세요.

### 인증되지 않은 TCP 연결

**사용 중단된 릴리스: v26.0**

**제거 예정 릴리스: v28.0**

Docker 데몬이 TCP 주소에서 수신 대기하도록 구성하려면 TLS 검증이 필수로 요구됩니다. 이 변경은 잠재적으로 안전하지 않은 네트워크를 통한 Docker 데몬 무단 접근을 방지하여 안전한 통신을 보장하는 것을 목표로 합니다. 이 필수 TLS 요구 사항은 `tcp://localhost`를 제외한 모든 TCP 주소에 적용됩니다.

버전 27.0 이상에서는 데몬이 TCP를 통한 원격 연결도 받아들이도록 구성되어 있을 때 `--tls=false` 또는 `--tlsverify=false` CLI 플래그를 지정하면 데몬이 시작되지 않습니다. `daemon.json`의 해당 구성 옵션에도 동일하게 적용됩니다.

TCP를 통한 Docker 데몬 원격 접근을 지원하려면 TLS 검증을 구현해야 합니다. 이렇게 하면 전송 중인 데이터를 암호화하고 상호 인증 메커니즘을 제공하여 연결을 안전하게 보호합니다.

데몬에 대한 원격 접근이 필요하지 않은 환경에서는 Docker 데몬을 Unix 소켓에 바인딩하는 것을 권장합니다. 원격 접근이 필요하지만 TLS 암호화를 적용하기 어려운 데몬의 경우, 대안으로 SSH 사용을 고려해 볼 수 있습니다.

Docker 데몬에 TLS(또는 SSH)를 구성하는 방법에 대한 자세한 정보, 도움말, 단계별 안내는 [Docker 데몬 소켓 보호](security/protect-access.md)를 참고하세요.

### 이미지 inspect의 `Container` 및 `ContainerConfig` 필드

**사용 중단된 릴리스: v25.0**

**제거된 릴리스: v26.0**

`docker inspect`가 반환하는 `Container` 및 `ContainerConfig` 필드는 대부분 클래식(BuildKit이 아닌) 이미지 빌더의 구현 세부 사항입니다. 이러한 필드는 이식성이 없으며, BuildKit 기반 빌더(v23.0부터 기본적으로 활성화됨)를 사용할 때는 비어 있습니다. 이러한 필드는 v25.0에서 사용 중단되었고 v26.0(API 버전 v1.45 이상)부터 생략됩니다. 이미지의 이미지 구성이 필요한 경우 `Config` 필드에서 얻을 수 있습니다.

### 레거시 API 버전 사용 중단

**사용 중단된 릴리스: v25.0**

**제거 예정 릴리스: v26.0**

Docker 데몬은 이전 클라이언트와의 하위 호환성을 위해 버전이 지정된 API를 제공합니다. Docker 클라이언트는 API 버전 협상을 수행하여 데몬이 지원하는 가장 최신 API 버전을 선택할 수 있습니다(필요한 경우 이전 버전의 API로 다운그레이드). API 버전 협상은 Docker v1.12.0(API 1.24)에서 도입되었으며, 그 이전의 클라이언트는 고정된 API 버전을 사용했습니다.

v25.0까지의 Docker Engine 버전은 해당 플랫폼의 안정 릴리스에 포함된 모든 [API 버전](https://docs.docker.com/reference/api/engine/#api-version-matrix)을 지원합니다. Linux의 Docker 데몬에서 지원되는 가장 이른 API 버전은 1.12(Docker Engine v1.0.0에 해당)이며, Windows의 Docker 데몬에서 지원되는 가장 이른 API 버전은 1.24(Docker Engine v1.12.0에 해당)입니다.

레거시 API 버전 지원(현재 버전의 Docker Engine에서 이전 API 버전 제공)은 주로 최신은 아니지만 여전히 지원되는 비교적 최근의 클라이언트 버전과 호환성을 제공하기 위한 것이며, 이는 흔한 시나리오입니다(Docker 데몬은 최신 릴리스로 업데이트되었지만 모든 클라이언트가 최신은 아니거나, 그 반대의 경우). 그 이전의 API 버전(EOL된 Docker 데몬 버전이 제공하던 API 버전)에 대한 지원은 "최선 노력(best effort)" 방식으로 제공됩니다.

이전 API 버전을 사용하는 경우는 드물며, 레거시 API 버전 지원에는 상당한 복잡성이 따릅니다(Docker 1.0.0은 10년 전에 릴리스되었습니다). 따라서 레거시 API 버전 지원을 사용 중단하기 시작할 것입니다.

Docker Engine v25.0은 기본적으로 1.24보다 오래된 API 버전을 비활성화합니다(Linux와 Windows 데몬의 최소 지원 API 버전을 맞춤). 1.24보다 오래된 API 버전을 사용하는 클라이언트로 연결하면 데몬이 오류를 반환합니다. 다음 예는 Docker CLI가 API 버전 1.23을 사용하도록 구성하며, 이때 오류가 발생합니다.

```console
DOCKER_API_VERSION=1.23 docker version
Error response from daemon: client version 1.23 is too old. Minimum supported API version is 1.24,
upgrade your client to a newer version
```

`1.24`보다 낮은 API 버전에 대한 지원은 Docker Engine v26에서 영구적으로 제거되었으며, 최소 지원 API 버전은 그 이후 릴리스에서 점진적으로 올라갈 예정입니다.

### 네트워크 Aliases 필드의 컨테이너 짧은 ID

**사용 중단된 릴리스: v25.0**

**제거된 릴리스: v26.0**

`docker inspect`가 반환하는 `Aliases` 필드에는 컨테이너가 시작된 후 컨테이너의 짧은 ID가 포함됩니다. 이 동작은 v25.0에서 사용 중단되었지만 다음 릴리스인 v26.0까지 유지됩니다. 해당 버전부터 `Aliases` 필드에는 `docker container create` 및 `docker run` 플래그 `--network-alias`로 설정한 별칭만 포함됩니다.

컨테이너 이름(지정된 경우), 호스트 이름, 네트워크 별칭, 컨테이너의 짧은 ID를 포함하는 새 필드 `DNSNames`가 v25.0에서 도입되었으며, `Aliases` 필드 대신 이 필드를 사용해야 합니다.

### 마운트 `bind-nonrecursive` 옵션

**사용 중단된 릴리스: v25.0**

**제거된 릴리스: v29.0**

`bind-nonrecursive` 옵션은 [`bind-recursive`] 옵션으로 대체되었습니다([cli-4316], [cli-4671] 참고). 이 옵션은 여전히 허용되었지만 다음과 같은 사용 중단 경고를 출력했습니다.

```console
bind-nonrecursive is deprecated, use bind-recursive=disabled instead
```

v29.0 릴리스에서는 이 경고가 제거되고 오류로 반환됩니다. 사용자는 대신 동등한 `bind-recursive=disabled` 옵션을 사용해야 합니다.

[`bind-recursive`]: storage/bind-mounts.md#recursive-mounts
[cli-4316]: <https://github.com/docker/cli/pull/4316>
[cli-4671]: <https://github.com/docker/cli/pull/4671>

### IsAutomated 필드 및 `is-automated` 필터(`docker search`)

**사용 중단된 릴리스: v25.0**

**제거된 릴리스: v28.2**

`is_automated` 필드는 Docker Hub의 검색 API에서 사용 중단되었습니다. 따라서 이미지 검색의 `IsAutomated` 필드는 앞으로 항상 `false`로 설정되며, "is-automated=true"로 검색하면 결과가 나오지 않습니다.

`AUTOMATED` 열은 v25.0에서 기본 `docker search` 및 `docker image search` 출력에서 제거되었으며, 이에 해당하는 `IsAutomated` 템플릿 기능은 v28.2에서 제거되었습니다.

### Logentries 로깅 드라이버

**사용 중단된 릴리스: v24.0**

**제거된 릴리스: v25.0**

logentries 서비스 SaaS가 2022년 11월 15일에 종료되어 이 로깅 드라이버는 작동하지 않게 되었습니다. 사용자는 이 로깅 드라이버를 더 이상 사용하지 않아야 하며, 이 드라이버는 Docker 25.0에서 제거되었습니다. 이 로깅 드라이버를 사용하는 기존 컨테이너는 업그레이드 후 "local" 로깅 드라이버를 사용하도록 마이그레이션됩니다.

### 데몬의 OOM 점수 조정

**사용 중단된 릴리스: v24.0**

**제거된 릴리스: v25.0**

`oom-score-adjust` 옵션은 데몬이 다른 프로세스보다 먼저 OOM으로 종료되는 것을 방지하기 위해 추가되었습니다. 데몬을 systemd 유닛으로 실행하는 것이 아직 일반적이지 않았기 때문에, 이 옵션은 주로 편의를 위해 추가되었습니다.

데몬이 자체 제한을 설정하는 것은 모범 사례가 아니며, 데몬을 시작하는 프로세스 관리자가 처리하는 편이 낫습니다.

Docker v20.10 이상은 더 이상 기본적으로 데몬의 OOM 점수를 조정하지 않으며, 대신 패키지와 함께 제공되는 systemd 유닛에 OOM 점수(OOMScoreAdjust)를 설정합니다.

현재 이 기능에 의존하는 사용자는 데몬을 시작할 때 systemd 또는 다른 수단을 사용하여 데몬의 OOM 점수를 조정하는 것이 좋습니다.

### BuildKit 빌드 정보

**사용 중단된 릴리스: v23.0**

**제거된 릴리스: v24.0**

[빌드 정보](https://github.com/moby/buildkit/blob/v0.11/docs/buildinfo.md) 구조는 [BuildKit v0.10.0](https://github.com/moby/buildkit/releases/tag/v0.10.0)에서 도입되었으며, 빌드에 사용된 모든 소스(이미지, Git 저장소)와 그 정확한 버전, 그리고 빌드에 전달된 구성을 볼 수 있게 해 주는 빌드 메타데이터와 함께 생성됩니다. 이미지 구성이 생성되는 경우 이 정보는 이미지 구성에도 포함됩니다.

### Linux 이미지용 레거시 빌더

**사용 중단된 릴리스: v23.0**

Docker v23.0은 이제 기본적으로 BuildKit을 사용하여 Linux 이미지를 빌드하며, `docker build`에 [Buildx](../build/index.md) CLI 구성 요소를 사용합니다. 이 변경으로 `docker build`는 이제 BuildKit이 제공하는, 이전에는 `docker buildx` 하위 명령을 통해서만 사용할 수 있었던 모든 고급 기능을 제공합니다.

Buildx 구성 요소는 `.deb` 또는 `.rpm` 패키지를 사용하여 `docker` CLI를 설치할 때 자동으로 설치되며, 정적으로 링크된 바이너리는 `download.docker.com`과 Docker Hub의 [`docker/buildx-bin` 이미지](https://hub.docker.com/r/docker/buildx-bin)를 통해 제공됩니다. Buildx 구성 요소 설치에 대한 자세한 안내는 [Buildx 절](../build/concepts/overview.md#install-buildx)을 참고하세요.

이 릴리스는 Linux 이미지용 클래식("레거시") 빌더의 사용 중단 주기가 시작됨을 의미합니다. 클래식 빌더에서는 (버그 수정을 제외하고) 더 이상 활발한 개발이 이루어지지 않습니다. BuildKit 개발은 5년 전에 시작되었고, Docker 18.09부터 "실험적" 단계를 벗어났으며, 이미 [Docker Desktop](https://docs.docker.com/desktop/previous-versions/3.x-mac/#docker-desktop-320)의 기본 빌더입니다. BuildKit은 일반적으로 사용하기에 안정적이라고 확신하지만 동작에 일부 변경이 있을 수 있습니다. BuildKit에서 문제가 발생하면 [GitHub의 BuildKit 이슈 트래커](https://github.com/moby/buildkit/){:target="_blank" rel="noopener" class="_"}에 문제를 보고해 주시기 바랍니다.

> Windows 이미지 빌드를 위한 클래식 빌더
>
> BuildKit은 (아직) Windows 이미지 빌드를 지원하지 않으며, `docker build`는
> Windows 데몬에서 네이티브 Windows 이미지를 빌드할 때 계속 클래식 빌더를
> 사용합니다.

### 레거시 빌더 폴백

**사용 중단된 릴리스: v23.0**

[Docker v23.0은 이제 기본적으로 BuildKit을 사용하여 Linux 이미지를 빌드](#legacy-builder-for-linux-images)하며, BuildKit으로 이미지를 빌드하려면 Buildx 구성 요소가 필요합니다. Buildx 구성 요소를 사용할 수 없어 BuildKit을 사용할 수 없는 상황이 있을 수 있습니다.

기본 빌더인 BuildKit으로 원활하게 전환할 수 있도록, Docker v23.0은 일부 상황에서 자동으로 폴백하거나 사용자가 문제를 해결하는 데 도움이 되는 오류를 표시합니다.

사용자가 BuildKit을 사용하기로 명시적으로 선택하지 않은 상황(즉, `DOCKER_BUILDKIT=1`이 설정되지 않은 경우)에서는 CLI가 자동으로 클래식 빌더로 폴백하지만 다음과 같은 사용 중단 경고를 출력합니다.

```text
DEPRECATED: The legacy builder is deprecated and will be removed in a future release.
            Install the buildx component to build images with BuildKit:
            https://docs.docker.com/go/buildx/
```

이 상황은 `docker` CLI가 정적 바이너리로 설치되었고 Buildx 구성 요소가 설치되지 않았거나 올바르게 설치되지 않은 경우에 발생할 수 있습니다. 이 폴백은 향후 릴리스에서 제거될 예정이므로, [Buildx 구성 요소를 설치](../build/concepts/overview.md#install-buildx)하고 빌드에 BuildKit을 사용하거나 `DOCKER_BUILDKIT=0`으로 BuildKit을 사용하지 않도록 선택하는 것을 권장합니다.

BuildKit을 사용하기로 선택했지만(`DOCKER_BUILDKIT=1`) Buildx 구성 요소가 없으면, 대신 오류가 출력되고 `docker build` 명령이 실패합니다.

```text
ERROR: BuildKit is enabled but the buildx component is missing or broken.
       Install the buildx component to build images with BuildKit:
       https://docs.docker.com/go/buildx/
```

빌드에 BuildKit을 계속 사용하려면 [Buildx 구성 요소를 설치](../build/concepts/overview.md#install-buildx)하는 것을 권장합니다. 또는 `DOCKER_BUILDKIT` 환경 변수를 해제하여 레거시 빌더로 폴백하거나, `DOCKER_BUILDKIT=0`으로 BuildKit을 사용하지 않도록 선택할 수 있습니다.

[클래식 빌더는 사용 중단](#legacy-builder-for-linux-images)되었으므로, 향후 릴리스에서는 자동 폴백과 BuildKit 사용 해제가 모두 더 이상 가능하지 않게 된다는 점에 유의하세요.

### CentOS 7 및 RHEL 7의 Btrfs 스토리지 드라이버

**제거된 릴리스: v23.0**

CentOS와 RHEL의 `btrfs` 스토리지 드라이버는 CentOS와 RHEL에서 기술 미리 보기로 제공되었지만, [Red Hat Enterprise Linux 7.4 릴리스](https://access.redhat.com/documentation/en-us/red_hat_enterprise_linux/7/html/storage_administration_guide/ch-btrfs)부터 사용 중단되었고 CentOS 8과 RHEL 8에서 제거되었습니다. CentOS에서 `btrfs` 스토리지 드라이버를 사용하는 사용자는 현재 기본 스토리지 드라이버인 `overlay2`와 같은 다른 스토리지 드라이버로 마이그레이션하는 것이 좋습니다. Docker 23.0은 사용자가 대체 드라이버로 마이그레이션할 수 있도록 `btrfs` 스토리지 드라이버를 계속 제공합니다. Docker의 다음 릴리스에서는 이 드라이버를 더 이상 제공하지 않습니다.

### 암호화된 TLS 개인 키 지원

**사용 중단된 릴리스: v20.10**

**제거된 릴리스: v23.0**

암호화된 TLS 개인 키의 사용은 사용 중단되었으며 제거되었습니다. Golang은 레거시 PEM 암호화([RFC 1423](https://datatracker.ietf.org/doc/html/rfc1423)에 명시됨)가 설계상 안전하지 않으므로 이에 대한 지원을 사용 중단했습니다([https://go-review.googlesource.com/c/go/+/264159](https://go-review.googlesource.com/c/go/+/264159) 참고).

이 기능을 사용하면 제공된 비밀번호로 암호화된 개인 키를 사용할 수 있었지만, 암호화가 깨진 것으로 알려져 있고 키가 파일 시스템에서 비밀번호 바로 옆에 있으므로 추가 보안을 제공하지 못했습니다. 계속 사용하려면 개인 키를 복호화하여 암호화되지 않은 상태로 저장하는 것이 좋습니다.

### Kubernetes 스택 및 컨텍스트 지원

**사용 중단된 릴리스: v20.10**

**제거된 릴리스: v23.0**

[Compose on Kubernetes](https://github.com/docker/compose-on-kubernetes)가 사용 중단됨에 따라, CLI의 `stack` 및 `context` 명령에서 Kubernetes 지원이 제거되었으며, 이 기능과 관련된 옵션은 이제 무시되거나 오류가 발생할 수 있습니다.

다음 명령줄 플래그가 `docker context` 하위 명령에서 제거되었습니다.

- `--default-stack-orchestrator` - swarm이 이제 스택의 유일한 (기본) 오케스트레이터입니다.
- `--kubernetes` - Kubernetes 엔드포인트를 더 이상 `docker context`에 저장할 수 없습니다.
- `--kubeconfig` - 컨텍스트를 kubeconfig 파일로 내보내는 기능은 더 이상 지원되지 않습니다.

`docker context inspect` 하위 명령의 출력에는 새 컨텍스트에 대해 `StackOrchestrator` 및 `Kubernetes` 엔드포인트 정보가 더 이상 포함되지 않습니다.

다음 명령줄 플래그가 `docker stack` 하위 명령에서 제거되었습니다.

- `--kubeconfig` - kubeconfig 파일을 컨텍스트로 사용하는 기능은 더 이상 지원되지 않습니다.
- `--namespace` - 스택의 Kubernetes 네임스페이스를 구성하는 기능은 더 이상 지원되지 않습니다.
- `--orchestrator` - swarm이 이제 스택의 유일한 (기본) 오케스트레이터입니다.

`DOCKER_STACK_ORCHESTRATOR`, `DOCKER_ORCHESTRATOR`, `KUBECONFIG` 환경 변수와 `~/.docker/config.json` CLI 구성 파일의 `stackOrchestrator` 옵션은 더 이상 사용되지 않으며 무시됩니다.

### 규격을 준수하지 않는 이미지 레지스트리에서 이미지 풀

**사용 중단된 릴리스: v20.10**

**제거된 릴리스: v28.2**

Docker Engine v20.10 이상에는 풀하기 전에 로컬 이미지 캐시의 이미지를 업데이트해야 하는지 확인하는 최적화가 포함되어 있어, Docker Engine이 불필요한 API 요청을 하는 것을 방지합니다. 이러한 최적화를 위해서는 컨테이너 이미지 레지스트리가 [Open Container Initiative 배포 사양](https://github.com/opencontainers/distribution-spec)을 준수해야 합니다.

대부분의 레지스트리는 사양을 준수하지만, 일부 레지스트리는 규격을 준수하지 않아 `docker pull`이 실패하는 경우가 있었습니다.

임시 해결책으로 Docker Engine v20.10에는 규격을 준수하지 않는 레지스트리를 사용할 때도 `docker pull`이 작동하도록 하는 폴백 메커니즘이 추가되었습니다. 이 상황에서는 다음과 같은 경고 메시지가 출력됩니다.

```text
WARNING Failed to pull manifest by the resolved digest. This registry does not
        appear to conform to the distribution registry specification; falling back to
        pull by tag. This fallback is DEPRECATED, and will be removed in a future
        release.
```

이 폴백은 사용자가 이미지를 규격을 준수하는 레지스트리로 마이그레이션하거나, 해당 레지스트리가 규격을 준수하게 될 수 있도록 추가되었습니다.

GitHub는 레거시 `docker.pkg.github.com` 레지스트리를 사용 중단했으며, GitHub Container Registry(GHCR, ghcr.io)로 대체하면서 [2025년 2월 24일에 서비스를 종료](https://github.blog/changelog/2025-01-23-legacy-docker-registry-closing-down/)하여 이 폴백은 더 이상 필요하지 않게 되었습니다.

### Windows의 Linux 컨테이너(LCOW)(실험적)

**사용 중단된 릴리스: v20.10**

**제거된 릴리스: v23.0**

Windows에서 Linux 컨테이너를 실행하는 실험적 기능(LCOW)은 Docker 17.09에서 기술 미리 보기로 도입되었습니다. 도입 이후 많은 개선이 이루어졌지만 이 기능은 완성 단계에 이르지 못했으며, WSL2의 Linux에서 Docker를 네이티브로 실행하는 방식을 택하면서 현재 개발이 중단되었습니다.

Windows 호스트에서 Linux 워크로드를 실행하려는 개발자는 대신 [WSL2를 사용하는 Docker Desktop](../desktop/features/wsl/index.md)을 사용하는 것이 좋습니다.

### cgroups v1의 BLKIO 가중치 옵션

**사용 중단된 릴리스: v20.10**

blkio 가중치 지정(`docker run --blkio-weight` 및 `docker run --blkio-weight-device`)은 이제 cgroups v1을 사용할 때 사용 중단된 것으로 표시됩니다. 해당 기능이 [Linux 커널 v5.0 이상에서 제거](https://github.com/torvalds/linux/commit/f382fb0bcef4c37dc049e9f6963e3baf204d815c)되었기 때문입니다. cgroups v2를 사용할 때 `--blkio-weight` 옵션은 [`io.weight](https://github.com/torvalds/linux/blob/v5.0/Documentation/admin-guide/cgroup-v2.rst#io)를 사용하여 구현됩니다.

### 커널 메모리 제한

**사용 중단된 릴리스: v20.10**

**제거된 릴리스: v23.0**

커널 메모리 제한 지정(`docker run --kernel-memory`)은 [Linux 커널이 v5.4에서 `kmem.limit_in_bytes`를 사용 중단](https://github.com/torvalds/linux/commit/0158115f702b0ba208ab0b5adf44cae99b3ebcc7)했기 때문에 더 이상 지원되지 않습니다. OCI 런타임 사양은 이제 이 옵션을 ["NOT RECOMMENDED"](https://github.com/opencontainers/runtime-spec/pull/1093)로 표시하며, `runc`와 같은 OCI 런타임은 더 이상 이 옵션을 지원하지 않습니다.

Docker API는 더 이상 kernel-memory 필드를 처리하지 않으며, Docker CLI v29.0에서는 `--kernel-memory` 옵션이 제거됩니다.

### 클러스터 저장소를 사용하는 클래식 Swarm 및 오버레이 네트워크

**사용 중단된 릴리스: v20.10**

**제거된 릴리스: v23.0**

독립 실행형("클래식") Swarm이 사용 중단되었으며, 이에 따라 외부 키/값 저장소를 사용하는 오버레이 네트워크의 사용도 중단되었습니다. 해당하는 `--cluster-advertise`, `--cluster-store`, `--cluster-store-opt` 데몬 옵션은 제거되었습니다.

### 레거시 `~/.dockercfg` 구성 파일 지원

**사용 중단된 릴리스: v20.10**

**제거된 릴리스: v23.0**

v1.7.0까지의 Docker CLI는 레지스트리에 인증(`docker login`)한 후 자격 증명을 저장하기 위해 `~/.dockercfg` 파일을 사용했습니다. Docker v1.7.0은 이 파일을 `~/.docker/config.json`에 위치한 새 CLI 구성 파일로 대체했습니다. 새 구성 파일을 구현하면서, 기존 사용자가 새 파일로 마이그레이션하는 것을 돕기 위해 이전 파일(및 파일 형식)은 폴백으로 유지되었습니다.

이전 파일 형식은 자격 증명의 안전하지 않은 저장을 조장하고(자격 증명이 암호화되지 않은 상태로 저장됨), Docker v1.7.0 이후 어떤 CLI 버전도 이 파일을 생성하지 않았으므로, 이 파일과 그 형식에 대한 지원이 제거되었습니다.

### 실험적 CLI 기능의 구성 옵션

**사용 중단된 릴리스: v19.03**

**제거된 릴리스: v23.0**

`DOCKER_CLI_EXPERIMENTAL` 환경 변수와 이에 해당하는 CLI 구성 파일의 `experimental` 필드는 사용 중단되었습니다. 실험적 기능은 기본적으로 활성화되며, 이러한 구성 옵션은 더 이상 작동하지 않습니다.

v23.0부터 Docker CLI는 `docker version` 출력에서 클라이언트의 `Experimental`을 더 이상 출력하지 않으며, 이 필드는 JSON 형식에서 제거되었습니다.

### CLI 플러그인 지원

**사용 중단된 릴리스: v20.10**

CLI Plugin API는 이제 사용 중단된 것으로 표시됩니다.

### Dockerfile 레거시 `ENV name value` 구문

**사용 중단된 릴리스: v20.10**

Dockerfile `ENV` 명령어에서는 `ENV name=value` 또는 `ENV name value`를 사용하여 값을 설정할 수 있습니다. 후자(`ENV name value`)의 형식은 모호할 수 있습니다. 예를 들어 다음은 값이 `"TWO= THREE=world"`인 단일 환경 변수(`ONE`)를 정의하지만, 세 개의 환경 변수를 설정하려는 의도였을 수 있습니다.

```dockerfile
ENV ONE TWO= THREE=world
```

또한 이 형식으로는 Dockerfile의 단일 `ENV` 줄에서 여러 환경 변수를 설정할 수 없습니다.

`ENV name value` 구문의 사용은 권장되지 않으며 향후 릴리스에서 제거될 수 있습니다. 사용자는 다음 예와 같이 `ENV name=value` 구문을 사용하도록 Dockerfile을 업데이트하는 것이 좋습니다.

```dockerfile
ENV ONE="" TWO="" THREE="world"
```

### `docker build --stream` 플래그(실험적) {#docker-build---stream-flag-experimental}

**사용 중단된 릴리스: v20.10**

**제거된 릴리스: v20.10**

Docker v17.07은 `docker build`에 실험적 `--stream` 플래그를 도입했습니다. 이 플래그를 사용하면 빌드 컨텍스트 전체를 무조건 전송하는 대신 데몬에 점진적으로 전송할 수 있었습니다.

이 기능은 기본적으로 스트리밍을 사용하는 BuildKit의 일부로 다시 구현되었으며, 클래식 빌더를 사용할 때는 `--stream` 옵션이 무시되고 대신 사용 중단 경고가 출력됩니다.

이 기능을 사용하려는 사용자는 `DOCKER_BUILDKIT=1` 환경 변수를 설정하거나 데몬 또는 CLI 구성 파일을 통해 BuildKit을 활성화하는 것이 좋습니다.

### `fluentd-async-connect` 로그 옵션

**사용 중단된 릴리스: v20.10**

**제거된 릴리스: v28.0**

fluentd 로깅 드라이버의 `--log-opt fluentd-async-connect` 옵션은 [`--log-opt fluentd-async`로 대체되어 사용 중단](https://github.com/moby/moby/pull/39086)되었습니다. 이전 옵션을 사용하면 데몬 로그에 다음과 같은 사용 중단 메시지가 기록됩니다.

```console
fluent#New: AsyncConnect is now deprecated, use Async instead
```

이전 옵션에 대한 지원이 제거되었으므로 앞으로는 `fluentd-async` 옵션을 사용하는 것이 좋습니다.

### 이미지 매니페스트 v2 스키마 1을 사용한 푸시 및 풀

**사용 중단된 릴리스: v19.03**

**기본적으로 비활성화된 릴리스: v26.0**

**제거된 릴리스: v28.2**

이미지 매니페스트 [v2 스키마 1](https://distribution.github.io/distribution/spec/deprecated-schema-v1/)과 "Docker Image v1" 형식은 [v2 스키마 2](https://distribution.github.io/distribution/spec/manifest-v2-2/) 및 [OCI 이미지 사양](https://github.com/opencontainers/image-spec/tree/v1.1.0) 형식으로 대체되어 사용 중단되었습니다.

이러한 레거시 형식은 더 이상 사용하지 않아야 하며, 현재 형식을 사용하도록 이미지를 업데이트하거나 더 최신 이미지로 업그레이드하는 것이 좋습니다. Docker v26.0부터 이러한 이미지를 풀하는 기능은 기본적으로 비활성화되며, v28.2에서 지원이 제거되었습니다. 이제 레거시 이미지를 풀하려고 하면 다음과 같은 오류가 발생합니다.

```console
$ docker pull ubuntu:10.04
Error response from daemon:
Docker Image Format v1 and Docker Image manifest version 2, schema 1 support has been removed.
Suggest the author of docker.io/library/ubuntu:10.04 to upgrade the image to the OCI Format or Docker Image manifest v2, schema 2.
More information at https://docs.docker.com/go/deprecated-image-specs/
```

### `docker engine` 하위 명령

**사용 중단된 릴리스: v19.03**

**제거된 릴리스: v20.10**

`docker engine activate`, `docker engine check`, `docker engine update`는 Docker Engine의 이미지 기반 배포를 사용하여 Docker Community 엔진을 Docker Enterprise로 업그레이드하는 대체 설치 방법을 제공했습니다.

이 기능은 Linux에서만, 그리고 로컬 노드에서 실행할 때만 사용할 수 있었습니다. 이 기능의 제한 사항과 널리 채택되지 않은 점을 고려하여, 표준 패키지 관리자를 통한 설치 방식으로 대체하고 `docker engine` 하위 명령은 제거될 예정입니다.

### 최상위 `docker deploy` 하위 명령(실험적)

**사용 중단된 릴리스: v19.03**

**제거된 릴리스: v20.10**

최상위 `docker deploy` 명령("Docker Application Bundle"(.dab) 파일 형식 사용)은 Docker 1.13 / 17.03에서 실험적 기능으로 도입되었지만, `docker stack deploy` 하위 명령을 사용하는 Docker Compose 파일 지원으로 대체되었습니다.

### "dab" 파일을 사용하는 `docker stack deploy`(실험적)

**사용 중단된 릴리스: v19.03**

**제거된 릴리스: v20.10**

이 기능은 개발이 이루어지지 않고 파일 형식도 활발히 사용되지 않으므로, DAB 파일 형식과 최상위 `docker deploy` 명령(19.03에서 기본적으로 숨겨짐)에 대한 지원은 제거되고 compose 파일을 사용하는 `docker stack deploy`로 대체될 예정입니다.

### `overlay2.override_kernel_check` 스토리지 옵션 지원

**사용 중단된 릴리스: v19.03**

**제거된 릴리스: v24.0**

이 데몬 구성 옵션은 overlay2 스토리지 드라이버에 필요한, 여러 하위 디렉터리(lower dir)를 사용하는 OverlayFS를 커널이 지원하는지 감지하는 데 쓰이는 Linux 커널 버전 확인을 비활성화했습니다. Docker v19.03.7부터 감지 방식이 개선되어 더 이상 커널 *버전*에 의존하지 않게 되었으므로 이 옵션은 더 이상 사용되지 않았습니다.

### AuFS 스토리지 드라이버

**사용 중단된 릴리스: v19.03**

**제거된 릴리스: v24.0**

`aufs` 스토리지 드라이버는 `overlay2`로 대체되어 사용 중단되었으며 Docker Engine v24.0에서 제거되었습니다. `aufs` 스토리지 드라이버 사용자는 Docker Engine v24.0으로 업그레이드하기 전에 `overlay2`와 같은 다른 스토리지 드라이버로 마이그레이션해야 합니다.

`aufs` 스토리지 드라이버는 원래 3.14 커널과 함께 출시된 Ubuntu 14.04 LTS처럼 OverlayFS를 지원하지 않는 배포판에서 Docker를 실행할 수 있게 해 주었습니다.

이제 Ubuntu 14.04는 더 이상 Docker가 지원하는 배포판이 아니며, 지원되는 모든 배포판에서 `overlay2`를 사용할 수 있으므로(커널 4.x를 사용하거나 여러 lowerdir 지원이 백포트되어 있음) `aufs` 스토리지 드라이버를 계속 유지 관리할 이유가 없습니다.

### 레거시 overlay 스토리지 드라이버

**사용 중단된 릴리스: v18.09**

**제거된 릴리스: v24.0**

`overlay` 스토리지 드라이버는 `overlay2` 스토리지 드라이버로 대체되어 사용 중단되었습니다. 새 드라이버는 `overlay`의 한계(과도한 inode 소비) 없이 모든 장점을 갖추고 있습니다. 레거시 `overlay` 스토리지 드라이버는 Docker Engine v24.0에서 제거되었습니다. `overlay` 스토리지 드라이버 사용자는 Docker Engine v24.0으로 업그레이드하기 전에 `overlay2` 스토리지 드라이버로 마이그레이션해야 합니다.

레거시 `overlay` 스토리지 드라이버를 사용하면 v4.x보다 오래된 커널에서 overlayFS 기반 파일 시스템을 사용할 수 있었습니다. 이제 지원되는 모든 배포판에서 `overlay2`를 실행할 수 있으므로(커널 4.x를 사용하거나 여러 lowerdir 지원이 백포트되어 있음) `overlay` 스토리지 드라이버를 계속 유지 관리할 이유가 없습니다.

### Device mapper 스토리지 드라이버

**사용 중단된 릴리스: v18.09**

**기본적으로 비활성화된 릴리스: v23.0**

**제거된 릴리스: v25.0**

`devicemapper` 스토리지 드라이버는 `overlay2`로 대체되어 사용 중단되었으며 Docker Engine v25.0에서 제거되었습니다. `devicemapper` 스토리지 드라이버 사용자는 Docker Engine v25.0으로 업그레이드하기 전에 `overlay2`와 같은 다른 스토리지 드라이버로 마이그레이션해야 합니다.

`devicemapper` 스토리지 드라이버는 다른 스토리지 드라이버(overlay2 또는 btrfs 등)를 지원하지 않는 오래된(3.x) 커널에서 Docker를 실행할 수 있게 해 줍니다.

이제 지원되는 모든 배포판에 `overlay2` 지원이 추가되었으므로(커널 4.x를 사용하거나 여러 lowerdir 지원이 백포트되어 있음) `devicemapper` 스토리지 드라이버를 계속 유지 관리할 이유가 없습니다.

### 엔진 레이블에서 예약된 네임스페이스 사용

**사용 중단된 릴리스: v18.06**

**제거된 릴리스: v20.10**

엔진 레이블의 네임스페이스 `com.docker.*`, `io.docker.*`, `org.dockerproject.*`는 항상 예약된 것으로 문서화되어 있었지만 강제된 적은 없었습니다.

이제 이러한 네임스페이스를 사용하면 사용을 자제하도록 엔진 로그에 경고가 기록되며, v20.10 이상에서는 대신 오류가 발생합니다.

### `--disable-legacy-registry` 재정의 데몬 옵션 {#--disable-legacy-registry-override-daemon-option}

**비활성화된 릴리스: v17.12**

**제거된 릴리스: v19.03**

`--disable-legacy-registry` 플래그는 Docker 17.12에서 비활성화되었으며 사용하면 오류를 출력합니다. 이 오류를 출력하기 위해 플래그 자체는 여전히 존재하지만 숨겨져 있습니다. 이 플래그는 Docker 19.03에서 제거되었습니다.

### V1 레지스트리와의 상호 작용

**기본적으로 비활성화된 릴리스: v17.06**

**제거된 릴리스: v17.12**

버전 1.8.3에서는 Docker 데몬이 v1 레지스트리에 대해 `pull`, `push`, `login` 작업을 수행하지 못하게 하는 플래그(`--disable-legacy-registry=false`)가 추가되었습니다. 기본적으로 활성화되어 있지만, 이는 v1 프로토콜을 사용 중단하려는 의도를 나타냅니다.

공개 레지스트리에 대한 v1 프로토콜 지원은 1.13에서 제거되었습니다. v1을 사용하는 모든 미러 구성은 [v2 레지스트리 미러](../docker-hub/image-library/mirror.md)를 사용하도록 업데이트해야 합니다.

Docker 17.12부터 V1 레지스트리에 대한 지원이 제거되었으며, `--disable-legacy-registry` 플래그를 더 이상 사용할 수 없고, 이 플래그를 설정하면 `dockerd`가 시작되지 않습니다.

### 기본값으로서의 비동기 `service create` 및 `service update`

**사용 중단된 릴리스: v17.05**

**기본적으로 비활성화된 릴리스: [v17.10](https://github.com/docker/docker-ce/releases/tag/v17.10.0-ce)**

Docker 17.05는 `docker service create`와 `docker service update`가 동기적으로 작동하도록 하는 선택적 `--detach=false` 옵션을 추가했습니다. 이 옵션은 Docker 17.10에서 기본적으로 활성화될 예정이며, 그 시점부터는 `--detach` 플래그를 사용하여 이전의 (비동기) 동작을 사용할 수 있습니다.

Docker 17.10에서는 `docker service rollback`과 `docker service scale`에 대해서도 이 옵션의 기본값이 이에 맞게 변경됩니다.

### `-g` 및 `--graph` 플래그(`dockerd`) {#-g-and---graph-flags-on-dockerd}

**사용 중단된 릴리스: v17.05**

**제거된 릴리스: v23.0**

`dockerd` 또는 `docker daemon` 명령의 `-g` 또는 `--graph` 플래그는 영구 데이터와 리소스 구성을 저장할 디렉터리를 지정하는 데 사용되었으며, 의미가 더 분명한 `--data-root` 플래그로 대체되었습니다. 이 플래그들은 v17.05에서 사용 중단되어 숨겨졌고 v23.0에서 제거되었습니다.

### NetworkSettings의 최상위 네트워크 속성

**사용 중단된 릴리스: [v1.13.0](https://github.com/docker/docker/releases/tag/v1.13.0)**

**제거 예정 릴리스: v17.12**

컨테이너를 검사할 때 `NetworkSettings`에는 기본("bridge") 네트워크에 대한 최상위 정보가 포함됩니다.

`EndpointID`, `Gateway`, `GlobalIPv6Address`, `GlobalIPv6PrefixLen`, `IPAddress`, `IPPrefixLen`, `IPv6Gateway`, `MacAddress`입니다.

이러한 속성은 `NetworkSettings.Networks`의 네트워크별 속성으로 대체되어 사용 중단되었습니다. 이 속성들은 Docker 1.9에서 이미 "사용 중단"되었지만 하위 호환성을 위해 유지되었습니다.

자세한 내용은 [#17538](https://github.com/docker/docker/pull/17538)을 참고하세요.

### `filter` 옵션(`/images/json` 엔드포인트)

**사용 중단된 릴리스: [v1.13.0](https://github.com/docker/docker/releases/tag/v1.13.0)**

**제거된 릴리스: v20.10**

참조(name 또는 name:tag)로 이미지 목록을 필터링하는 `filter` 옵션은 이제 `reference`라는 일반 필터로 구현되어 있습니다.

### `repository:shortid` 이미지 참조

**사용 중단된 릴리스: [v1.13.0](https://github.com/docker/docker/releases/tag/v1.13.0)**

**제거된 릴리스: v17.12**

이미지를 참조하는 `repository:shortid` 구문은 거의 사용되지 않고, 태그 참조와 충돌하며, 다이제스트 참조와 혼동될 수 있습니다.

이미지를 참조하는 `repository:shortid` 표기법에 대한 지원은 Docker 17.12에서 제거되었습니다.

### `docker daemon` 하위 명령

**사용 중단된 릴리스: [v1.13.0](https://github.com/docker/docker/releases/tag/v1.13.0)**

**제거된 릴리스: v17.12**

데몬은 별도의 바이너리(`dockerd`)로 이동했으며, 대신 이 바이너리를 사용해야 합니다.

### 엔진 레이블에서 값이 충돌하는 중복 키

**사용 중단된 릴리스: [v1.13.0](https://github.com/docker/docker/releases/tag/v1.13.0)**

**제거된 릴리스: v17.12**

값이 충돌하는 중복 키를 설정하면 오류가 발생하고 데몬이 시작되지 않습니다.

### Dockerfile의 `MAINTAINER`

**사용 중단된 릴리스: [v1.13.0](https://github.com/docker/docker/releases/tag/v1.13.0)**

`MAINTAINER`는 이제 대신 사용해야 하는 `LABEL`의 매우 제한적인 초기 형태였습니다.

### 버전이 없는 API 호출

**사용 중단된 릴리스: [v1.13.0](https://github.com/docker/docker/releases/tag/v1.13.0)**

**제거 예정 릴리스: v17.12**

향후 Engine 버전과의 호환성을 보장하려면 모든 API 호출에 API 버전을 제공해야 합니다. 예를 들어 단순히 URL `/containers/json`을 요청하는 대신, 이제 `/v1.25/containers/json`을 요청해야 합니다.

### overlay/overlay2에서 `d_type`을 지원하지 않는 기반 파일 시스템

**사용 중단된 릴리스: [v1.13.0](https://github.com/docker/docker/releases/tag/v1.13.0)**

**제거된 릴리스: v17.12**

overlay 및 overlay2 스토리지 드라이버는 기반 파일 시스템이 `d_type`을 지원하지 않으면 예상대로 작동하지 않습니다. 예를 들어 XFS는 `ftype=0` 옵션으로 포맷된 경우 `d_type`을 지원하지 않습니다.

이러한 설정에 대한 지원은 제거되었으며, 이제 Docker v23.0 이상은 `d_type`을 지원하지 않는 기반 파일 시스템에서 `overlay2` 또는 `overlay` 스토리지 드라이버를 사용하려고 하면 시작되지 않습니다.

자세한 내용은 [#27358](https://github.com/docker/docker/issues/27358)을 참고하세요.

### `--automated` 및 `--stars` 플래그(`docker search`) {#--automated-and---stars-flags-on-docker-search}

**사용 중단된 릴리스: [v1.12.0](https://github.com/docker/docker/releases/tag/v1.12.0)**

**제거된 릴리스: v20.10**

`docker search --automated` 및 `docker search --stars` 옵션은 사용 중단되었습니다. 대신 `docker search --filter=is-automated=<true|false>`와 `docker search --filter=stars=...`를 사용하세요.

### `-h` 단축 옵션(`--help`) {#-h-shorthand-for---help}

**사용 중단된 릴리스: [v1.12.0](https://github.com/docker/docker/releases/tag/v1.12.0)**

**제거 예정 릴리스: v17.09**

단축 옵션(`-h`)은 Linux에서 `--help`보다 덜 일반적이며, (예를 들어 `docker create`의 `-h` / `--hostname`과 충돌하므로) 모든 하위 명령에서 사용할 수는 없습니다. 이러한 이유로 `-h` 단축 옵션은 하위 명령의 "usage" 출력에 표시되지 않았고 문서화되지도 않았으며, 이제 "deprecated"(사용 중단)로 표시됩니다.

### `-e` 및 `--email` 플래그(`docker login`) {#-e-and---email-flags-on-docker-login}

**사용 중단된 릴리스: [v1.11.0](https://github.com/docker/docker/releases/tag/v1.11.0)**

**제거된 릴리스: [v17.06](https://github.com/docker/docker-ce/releases/tag/v17.06.0-ce)**

`docker login`은 지정한 사용자 이름이 존재하지 않을 때 더 이상 대상 레지스트리에 계정을 자동으로 등록하지 않습니다. 이 변경으로 인해 email 플래그는 더 이상 필요하지 않으며 사용 중단될 예정입니다.

### 구분자(`:`): `--security-opt` 플래그(`docker run`) {#separator--of---security-opt-flag-on-docker-run}

**사용 중단된 릴리스: [v1.11.0](https://github.com/docker/docker/releases/tag/v1.11.0)**

**제거 예정 릴리스: v17.06**

`--security-opt` 플래그는 더 이상 키와 값을 구분하는 데 콜론 구분자(`:`)를 사용하지 않으며, `--storage-opt`와 같은 다른 유사한 플래그와의 일관성을 위해 등호(`=`)를 사용합니다.

### 기본 브리지 네트워크의 링크

**사용 중단된 릴리스: v1.10**
**제거 예정 릴리스: v30.0**

`docker create`와 `docker run`의 `--link` 옵션은 `--network`를 지정하지 않고 사용하는 경우 v1.10에서 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다. 대신 사용자 지정 네트워크를 사용해야 합니다. Docker 29.6에서는 기본 브리지 네트워크에 이 옵션을 사용할 때 사용 중단 경고가 추가되었습니다.

기본이 아닌 네트워크를 사용하는 경우 `--link` 옵션은 여전히 지원됩니다.

### API의 모호한 이벤트 필드

**사용 중단된 릴리스: [v1.10.0](https://github.com/docker/docker/releases/tag/v1.10.0)**

이벤트 API의 `ID`, `Status`, `From` 필드는 더 풍부한 구조로 대체되어 사용 중단되었습니다. 새 형식은 이벤트 API 문서를 참고하세요.

### `-f` 플래그(`docker tag`)

**사용 중단된 릴리스: [v1.10.0](https://github.com/docker/docker/releases/tag/v1.10.0)**

**제거된 릴리스: [v1.12.0](https://github.com/docker/docker/releases/tag/v1.12.0)**

다양한 `docker` 명령에서 태그 지정의 일관성을 유지하기 위해 `docker tag` 명령의 `-f` 플래그는 사용 중단되었습니다. 태그를 한 이미지에서 다른 이미지로 옮기기 위해 더 이상 `-f`를 지정할 필요가 없습니다. `-f` 플래그가 없고 지정한 태그가 이미 사용 중이더라도 `docker`는 오류를 발생시키지 않습니다.

### API 컨테이너 시작 시 HostConfig

**사용 중단된 릴리스: [v1.10.0](https://github.com/docker/docker/releases/tag/v1.10.0)**

**제거된 릴리스: [v1.12.0](https://github.com/docker/docker/releases/tag/v1.12.0)**

`POST /containers/{name}/start`에 `HostConfig`를 전달하는 방식은 컨테이너 생성 시(`POST /containers/create`) 정의하는 방식으로 대체되어 사용 중단되었습니다.

### `--before` 및 `--since` 플래그(`docker ps`) {#--before-and---since-flags-on-docker-ps}

**사용 중단된 릴리스: [v1.10.0](https://github.com/docker/docker/releases/tag/v1.10.0)**

**제거된 릴리스: [v1.12.0](https://github.com/docker/docker/releases/tag/v1.12.0)**

`docker ps --before` 및 `docker ps --since` 옵션은 사용 중단되었습니다. 대신 `docker ps --filter=before=...`와 `docker ps --filter=since=...`를 사용하세요.

### 드라이버별 로그 태그

**사용 중단된 릴리스: [v1.9.0](https://github.com/docker/docker/releases/tag/v1.9.0)**

**제거된 릴리스: [v1.12.0](https://github.com/docker/docker/releases/tag/v1.12.0)**

이제 로그 태그는 여러 로깅 드라이버에서 표준 방식으로 생성됩니다. 이에 따라 드라이버별 로그 태그 옵션인 `syslog-tag`, `gelf-tag`, `fluentd-tag`는 범용 `tag` 옵션으로 대체되어 사용 중단되었습니다.

```console
$ docker --log-driver=syslog --log-opt tag="{{.ImageName}}/{{.Name}}/{{.ID}}"
```

### Docker Content Trust ENV 암호문 변수 이름 변경

**사용 중단된 릴리스: [v1.9.0](https://github.com/docker/docker/releases/tag/v1.9.0)**

**제거된 릴리스: [v1.12.0](https://github.com/docker/docker/releases/tag/v1.12.0)**

1.9부터 Docker Content Trust의 Offline 키는 Root 키로, Tagging 키는 Repository 키로 이름이 변경되었습니다. 이 이름 변경에 따라 해당 환경 변수도 변경합니다.

- DOCKER_CONTENT_TRUST_OFFLINE_PASSPHRASE의 이름은 이제 DOCKER_CONTENT_TRUST_ROOT_PASSPHRASE입니다.
- DOCKER_CONTENT_TRUST_TAGGING_PASSPHRASE의 이름은 이제 DOCKER_CONTENT_TRUST_REPOSITORY_PASSPHRASE입니다.

### `/containers/(id or name)/copy` 엔드포인트

**사용 중단된 릴리스: [v1.8.0](https://github.com/docker/docker/releases/tag/v1.8.0)**

**제거된 릴리스: [v1.12.0](https://github.com/docker/docker/releases/tag/v1.12.0)**

`/containers/(id or name)/copy` 엔드포인트는 `/containers/(id or name)/archive`로 대체되어 사용 중단되었습니다.

### LXC 내장 exec 드라이버

**사용 중단된 릴리스: [v1.8.0](https://github.com/docker/docker/releases/tag/v1.8.0)**

**제거된 릴리스: [v1.10.0](https://github.com/docker/docker/releases/tag/v1.10.0)**

내장 LXC 실행 드라이버, lxc-conf 플래그 및 API 필드가 제거되었습니다.

### 이전 명령줄 옵션

**사용 중단된 릴리스: [v1.8.0](https://github.com/docker/docker/releases/tag/v1.8.0)**

**제거된 릴리스: [v1.10.0](https://github.com/docker/docker/releases/tag/v1.10.0)**

`-d` 및 `--daemon` 플래그는 사용 중단되었습니다. 대신 별도의 `dockerd` 바이너리를 사용하세요.

일부 명령줄 옵션의 다음과 같은 단일 대시(`-opt`) 변형은 사용 중단되었으며 이중 대시 옵션(`--opt`)으로 대체되었습니다.

- `docker attach -nostdin`
- `docker attach -sig-proxy`
- `docker build -no-cache`
- `docker build -rm`
- `docker commit -author`
- `docker commit -run`
- `docker events -since`
- `docker history -notrunc`
- `docker images -notrunc`
- `docker inspect -format`
- `docker ps -beforeId`
- `docker ps -notrunc`
- `docker ps -sinceId`
- `docker rm -link`
- `docker run -cidfile`
- `docker run -dns`
- `docker run -entrypoint`
- `docker run -expose`
- `docker run -link`
- `docker run -lxc-conf`
- `docker run -n`
- `docker run -privileged`
- `docker run -volumes-from`
- `docker search -notrunc`
- `docker search -stars`
- `docker search -t`
- `docker search -trusted`
- `docker tag -force`

다음 이중 대시 옵션은 사용 중단되었으며 대체 옵션이 없습니다.

- `docker run --cpuset`
- `docker run --networking`
- `docker ps --since-id`
- `docker ps --before-id`
- `docker search --trusted`

**사용 중단된 릴리스: [v1.5.0](https://github.com/docker/docker/releases/tag/v1.5.0)**

**제거된 릴리스: [v1.12.0](https://github.com/docker/docker/releases/tag/v1.12.0)**

단일 대시(`-help`)는 제거되었으며 이중 대시 `--help`로 대체되었습니다.

### `--api-enable-cors` 플래그(`dockerd`) {#--api-enable-cors-flag-on-dockerd}

**사용 중단된 릴리스: [v1.6.0](https://github.com/docker/docker/releases/tag/v1.6.0)**

**제거된 릴리스: [v17.09](https://github.com/docker/docker-ce/releases/tag/v17.09.0-ce)**

`--api-enable-cors` 플래그는 v1.6.0부터 사용 중단되었습니다. 대신 `--api-cors-header` 플래그를 사용하세요.

### `--run` 플래그(`docker commit`) {#--run-flag-on-docker-commit}

**사용 중단된 릴리스: [v0.10.0](https://github.com/docker/docker/releases/tag/v0.10.0)**

**제거된 릴리스: [v1.13.0](https://github.com/docker/docker/releases/tag/v1.13.0)**

`docker commit` 명령의 `--run` 플래그(및 짧은 버전인 `-run`)는 `Dockerfile` 명령을 전달할 수 있는 `--changes` 플래그로 대체되어 사용 중단되었습니다.

### `docker import`의 세 인수 형식

**사용 중단된 릴리스: [v0.6.7](https://github.com/docker/docker/releases/tag/v0.6.7)**

**제거된 릴리스: [v1.12.0](https://github.com/docker/docker/releases/tag/v1.12.0)**

`docker import` 명령 형식 `file|URL|- [REPOSITORY [TAG]]`는 2013년 11월부터 사용 중단되었습니다. 이 형식은 더 이상 지원되지 않습니다.
