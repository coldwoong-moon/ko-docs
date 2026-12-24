<!-- 원문: https://docs.docker.com/engine/release-notes/prior-releases/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Engine 이전 릴리스

## 1.13.1 (2017-02-08)

!!! important "Important"

    `devicemapper`가 기본 스토리지 드라이버였던 Linux 배포판에서는 이제 `overlay2` 또는 `overlay`가 기본으로 사용됩니다(커널이 지원하는 경우). devicemapper를 사용하려면 `--storage-driver` 데몬 옵션을 사용하거나 `daemon.json` 구성 파일에 "storage-driver"를 설정하여 사용할 스토리지 드라이버를 직접 구성할 수 있습니다.

!!! important "Important"

    Docker 1.13에서는 Docker 1.12에 도입된 실험적 버전과 비교해 관리형 플러그인 api가 변경되었습니다. Docker 1.13으로 업그레이드하기 *전에* Docker 1.12로 설치한 플러그인을 반드시 **제거**해야 합니다. `docker plugin rm` 명령으로 플러그인을 제거할 수 있습니다.

이전에 설치한 플러그인을 제거하지 않고 이미 Docker 1.13으로 업그레이드했다면 Docker 데몬이 시작될 때 다음 메시지가 표시될 수 있습니다.

```text
Error starting daemon: json: cannot unmarshal string into Go value of type types.PluginEnv
```

모든 플러그인을 직접 제거하고 이 문제를 해결하려면 다음 단계를 따르세요.

1. `/var/lib/docker/plugins/`에서 plugins.json을 제거합니다.
2. Docker를 다시 시작합니다. Docker 데몬이 오류 없이 시작되는지 확인합니다.
3. 플러그인을 다시 설치합니다.

### Contrib

* tini의 사용자 지정 빌드를 요구하지 않습니다. [#28454](https://github.com/docker/docker/pull/28454)
* Go 1.7.5로 업그레이드했습니다. [#30489](https://github.com/docker/docker/pull/30489)

### 원격 API(v1.26)와 클라이언트

+ compose 파일을 사용하는 docker stack deploy에서 시크릿을 지원합니다. [#30144](https://github.com/docker/docker/pull/30144)

### 런타임

* `docker system df`의 크기 문제를 수정했습니다. [#30378](https://github.com/docker/docker/pull/30378)
* Swarm 인증서가 만료되었을 때 `docker inspect`에서 발생하던 오류를 수정했습니다. [#29246](https://github.com/docker/docker/pull/29246)
* 활성화 오류가 있는 v1 플러그인에서 발생하던 교착 상태를 수정했습니다. [#30408](https://github.com/docker/docker/pull/30408)
* SELinux 회귀 문제를 수정했습니다. [#30649](https://github.com/docker/docker/pull/30649)

### 플러그인

* swarm 모드에서 전역 범위 네트워크 플러그인(v2)을 지원합니다. [#30332](https://github.com/docker/docker/pull/30332)
+ `docker plugin upgrade`를 추가했습니다. [#29414](https://github.com/docker/docker/pull/29414)

### Windows

* Windows에서 오래된 플러그인과 관련된 작은 회귀 문제를 수정했습니다. [#30150](https://github.com/docker/docker/pull/30150)
* Windows에서 표시되던 경고를 수정했습니다. [#30730](https://github.com/docker/docker/pull/30730)

## 1.13.0 (2017-01-18)

!!! important "Important"

    `devicemapper`가 기본 스토리지 드라이버였던 Linux 배포판에서는 이제 `overlay2` 또는 `overlay`가 기본으로 사용됩니다(커널이 지원하는 경우). devicemapper를 사용하려면 `--storage-driver` 데몬 옵션을 사용하거나 `daemon.json` 구성 파일에 "storage-driver"를 설정하여 사용할 스토리지 드라이버를 직접 구성할 수 있습니다.

!!! important "Important"

    Docker 1.13에서는 Docker 1.12에 도입된 실험적 버전과 비교해 관리형 플러그인 api가 변경되었습니다. Docker 1.13으로 업그레이드하기 *전에* Docker 1.12로 설치한 플러그인을 반드시 **제거**해야 합니다. `docker plugin rm` 명령으로 플러그인을 제거할 수 있습니다.

이전에 설치한 플러그인을 제거하지 않고 이미 Docker 1.13으로 업그레이드했다면 Docker 데몬이 시작될 때 다음 메시지가 표시될 수 있습니다.

```text
Error starting daemon: json: cannot unmarshal string into Go value of type types.PluginEnv
```

모든 플러그인을 직접 제거하고 이 문제를 해결하려면 다음 단계를 따르세요.

1. `/var/lib/docker/plugins/`에서 plugins.json을 제거합니다.
2. Docker를 다시 시작합니다. Docker 데몬이 오류 없이 시작되는지 확인합니다.
3. 플러그인을 다시 설치합니다.

### 빌더

+ 빌드 시 캐시 소스로 사용할 이미지를 지정하는 기능을 추가했습니다. 이 이미지는 로컬 부모 체인이 없어도 되며 다른 레지스트리에서 풀할 수 있습니다. [#26839](https://github.com/docker/docker/pull/26839)
+ (실험적) 빌드가 성공한 후 이미지 레이어를 FROM 이미지로 스쿼시하는 옵션을 추가했습니다. [#22641](https://github.com/docker/docker/pull/22641)
* 이스케이프 뒤에 빈 줄이 있을 때의 dockerfile 파서를 수정했습니다. [#24725](https://github.com/docker/docker/pull/24725)
- `docker build`에 단계 번호를 추가했습니다. [#24978](https://github.com/docker/docker/pull/24978)
+ 이미지 빌드 중 빌드 컨텍스트 압축 지원을 추가했습니다. [#25837](https://github.com/docker/docker/pull/25837)
+ `docker build`에 `--network`를 추가했습니다. [#27702](https://github.com/docker/docker/pull/27702)
- `docker build`와 `docker run`의 `--label` 플래그 동작이 일관되지 않던 문제를 수정했습니다. [#26027](https://github.com/docker/docker/issues/26027)
- overlay 스토리지 드라이버를 사용할 때 이미지 레이어가 일관되지 않던 문제를 수정했습니다. [#27209](https://github.com/docker/docker/pull/27209)
* 이제 사용하지 않는 빌드 인수가 허용됩니다. 오류가 발생하고 빌드가 실패하는 대신 경고가 표시됩니다. [#27412](https://github.com/docker/docker/pull/27412)
- Windows에서 빌더 캐시 문제를 수정했습니다. [#27805](https://github.com/docker/docker/pull/27805)
+ Windows의 빌더에서 `USER`를 허용합니다. [#28415](https://github.com/docker/docker/pull/28415)
+ Windows에서 환경 변수를 대소문자 구분 없이 처리합니다. [#28725](https://github.com/docker/docker/pull/28725)

### Contrib

+ PPC64LE의 Ubuntu 16.04 Xenial용 docker deb 빌드 지원을 추가했습니다. [#23438](https://github.com/docker/docker/pull/23438)
+ s390x의 Ubuntu 16.04 Xenial용 docker deb 빌드 지원을 추가했습니다. [#26104](https://github.com/docker/docker/pull/26104)
+ PPC64LE의 Ubuntu 16.10 Yakkety Yak용 docker deb 빌드 지원을 추가했습니다. [#28046](https://github.com/docker/docker/pull/28046)
- VMWare Photon OS용 RPM 빌더를 추가했습니다. [#24116](https://github.com/docker/docker/pull/24116)
+ tgz에 셸 자동 완성을 추가했습니다. [#27735](https://github.com/docker/docker/pull/27735)
* 중국에 있는 미러를 사용할 수 있도록 설치 스크립트를 업데이트했습니다. [#27005](https://github.com/docker/docker/pull/27005)
+ Ubuntu 16.10 Yakkety Yak용 DEB 빌더를 추가했습니다. [#27993](https://github.com/docker/docker/pull/27993)
+ Fedora 25용 RPM 빌더를 추가했습니다. [#28222](https://github.com/docker/docker/pull/28222)
+ aarch64에 `make deb` 지원을 추가했습니다. [#27625](https://github.com/docker/docker/pull/27625)

### 배포

* notary 의존성을 0.4.2로 업데이트했습니다(전체 변경 로그는 [여기](https://github.com/docker/notary/releases/tag/v0.4.2)). [#27074](https://github.com/docker/docker/pull/27074)

    - Windows에서의 컴파일을 지원합니다. [docker/notary#970](https://github.com/docker/notary/pull/970)
    - 클라이언트 인증 오류에 대한 오류 메시지를 개선했습니다. [docker/notary#972](https://github.com/docker/notary/pull/972)
    - `~/.docker/trust/private/root_keys`나 `~/.docker/trust/private/tuf_keys` 아래뿐 아니라 `~/.docker/trust/private` 디렉터리의 어디에 있는 키든 찾을 수 있도록 지원합니다. [docker/notary#981](https://github.com/docker/notary/pull/981)
    - 이전에는 업데이트 중 어떤 오류가 발생하든 클라이언트가 캐시로 폴백했습니다. 이제는 네트워크 오류가 있거나, 서버를 사용할 수 없거나, 서버에 TUF 데이터가 없는 경우에만 폴백합니다. 유효하지 않은 TUF 데이터가 있으면 업데이트가 실패합니다. 예를 들어 유효하지 않은 루트 교체가 있었던 경우입니다. [docker/notary#982](https://github.com/docker/notary/pull/982)
    - 루트 유효성 검사와 yubikey 디버그 로깅을 개선했습니다. [docker/notary#858](https://github.com/docker/notary/pull/858) [docker/notary#891](https://github.com/docker/notary/pull/891)
    - 루트 또는 위임용 인증서의 만료가 가까우면 경고합니다. [docker/notary#802](https://github.com/docker/notary/pull/802)
    - 역할 메타데이터의 만료가 가까우면 경고합니다. [docker/notary#786](https://github.com/docker/notary/pull/786)
    - 암호 문구 입력 시도 횟수 계산과 터미널 감지를 수정했습니다. [docker/notary#906](https://github.com/docker/notary/pull/906)

- 서로 다른 사용자가 인증된 레지스트리에 같은 레이어를 푸시할 때 불필요한 블롭 업로드를 피합니다. [#26564](https://github.com/docker/docker/pull/26564)
* 레지스트리 자격 증명을 외부 스토리지에 저장할 수 있습니다. [#26354](https://github.com/docker/docker/pull/26354)

### 로깅

* 모든 로깅 드라이버에서 기본 로깅 태그 값을 표준화했습니다. [#22911](https://github.com/docker/docker/pull/22911)
- 긴 로그 줄을 기록할 때의 성능과 메모리 사용을 개선했습니다. [#22982](https://github.com/docker/docker/pull/22982)
+ Windows에서 syslog 드라이버를 활성화했습니다. [#25736](https://github.com/docker/docker/pull/25736)
+ Logentries 드라이버를 추가했습니다. [#27471](https://github.com/docker/docker/pull/27471)
+ 태그를 지원하도록 AWS 로그 드라이버를 업데이트했습니다. [#27707](https://github.com/docker/docker/pull/27707)
+ fluentd에 Unix 소켓 지원을 추가했습니다. [#26088](https://github.com/docker/docker/pull/26088)
* Windows에서 fluentd 로깅 드라이버를 활성화했습니다. [#28189](https://github.com/docker/docker/pull/28189)
- journald 필드 이름으로 사용되는 docker 레이블을 정제합니다. [#23725](https://github.com/docker/docker/pull/23725)
- `docker logs --tail`이 예상보다 적은 줄을 반환하던 문제를 수정했습니다. [#28203](https://github.com/docker/docker/pull/28203)
- Splunk 로깅 드라이버: 성능과 안정성을 개선했습니다. [#26207](https://github.com/docker/docker/pull/26207)
- Splunk 로깅 드라이버: 형식을 구성할 수 있고 연결 확인을 건너뛸 수 있습니다. [#25786](https://github.com/docker/docker/pull/25786)

### 네트워킹

+ swarm 모드 오버레이 네트워크에서 `docker run`이 작동하도록 `--attachable` 네트워크 지원을 추가했습니다. [#25962](https://github.com/docker/docker/pull/25962)
+ `docker service create`의 `--publish` 옵션을 사용하여 서비스에서 호스트 포트 PublishMode를 지원합니다. [#27917](https://github.com/docker/docker/pull/27917) 및 [#28943](https://github.com/docker/docker/pull/28943)
+ Windows server 2016 오버레이 네트워크 드라이버 지원을 추가했습니다(곧 나올 ws2016 업데이트 필요). [#28182](https://github.com/docker/docker/pull/28182)
* 기본 `FORWARD` 정책을 `DROP`으로 변경했습니다. [#28257](https://github.com/docker/docker/pull/28257)
+ Windows에서 미리 정의된 네트워크에 정적 IP 주소를 지정하는 기능을 추가했습니다. [#22208](https://github.com/docker/docker/pull/22208)
- `docker run`의 `--publish` 플래그가 IPv6 주소에서 작동하지 않던 문제를 수정했습니다. [#27860](https://github.com/docker/docker/pull/27860)
- 네트워크를 검사할 때 게이트웨이가 마스크와 함께 표시되던 문제를 수정했습니다. [#25564](https://github.com/docker/docker/pull/25564)
- 브리지에 주소가 여러 개 있으면 `--fixed-cidr`의 주소가 올바르지 않을 수 있던 문제를 수정했습니다. [#26659](https://github.com/docker/docker/pull/26659)
+ `docker network inspect`에 생성 타임스탬프를 추가했습니다. [#26130](https://github.com/docker/docker/pull/26130)
- swarm 오버레이 네트워크의 경우 `docker network inspect`에 피어 노드를 표시합니다. [#28078](https://github.com/docker/docker/pull/28078)
- 서비스 VIP 주소에 대한 ping을 활성화했습니다. [#28019](https://github.com/docker/docker/pull/28019)

### 플러그인

- 플러그인을 실험적 기능에서 정식 기능으로 옮겼습니다. [#28226](https://github.com/docker/docker/pull/28226)
- `docker plugin remove`에 `--force`를 추가했습니다. [#25096](https://github.com/docker/docker/pull/25096)
* 권한 부여 플러그인을 동적으로 다시 로드하는 기능을 추가했습니다. [#22770](https://github.com/docker/docker/pull/22770)
+ `docker plugin ls`에 설명을 추가했습니다. [#25556](https://github.com/docker/docker/pull/25556)
+ `docker plugin inspect`에 `-f`/`--format`을 추가했습니다. [#25990](https://github.com/docker/docker/pull/25990)
+ `docker plugin create` 명령을 추가했습니다. [#28164](https://github.com/docker/docker/pull/28164)
* 요청의 TLS 피어 인증서를 권한 부여 플러그인에 전송합니다. [#27383](https://github.com/docker/docker/pull/27383)
* swarm 모드에서 전역 범위 네트워크 플러그인과 ipam 플러그인을 지원합니다. [#27287](https://github.com/docker/docker/pull/27287)
* `docker plugin install`을 두 개의 API 호출 `/privileges`와 `/pull`로 나누었습니다. [#28963](https://github.com/docker/docker/pull/28963)

### 원격 API(v1.25)와 클라이언트

+ Compose 파일을 사용한 `docker stack deploy`를 지원합니다. [#27998](https://github.com/docker/docker/pull/27998)
+ (실험적) 체크포인트와 복원을 구현했습니다. [#22049](https://github.com/docker/docker/pull/22049)
+ `docker info`에 `--format` 플래그를 추가했습니다. [#23808](https://github.com/docker/docker/pull/23808)
* `docker volume create`에서 `--name`을 제거했습니다. [#23830](https://github.com/docker/docker/pull/23830)
+ `docker stack ls`를 추가했습니다. [#23886](https://github.com/docker/docker/pull/23886)
+ 새로운 ps 필터 `is-task`를 추가했습니다. [#24411](https://github.com/docker/docker/pull/24411)
+ `docker service create`에 `--env-file` 플래그를 추가했습니다. [#24844](https://github.com/docker/docker/pull/24844)
+ `docker stats`에 `--format`을 추가했습니다. [#24987](https://github.com/docker/docker/pull/24987)
+ swarm 노드에서 `docker node ps`의 기본값을 `self`로 설정했습니다. [#25214](https://github.com/docker/docker/pull/25214)
+ `docker service create`에 `--group`을 추가했습니다. [#25317](https://github.com/docker/docker/pull/25317)
+ service/node/stack ps 출력에 `--no-trunc`를 추가했습니다. [#25337](https://github.com/docker/docker/pull/25337)
+ go 클라이언트가 연결(attach) 과정의 일부로 컨테이너 로그를 요청할 수 있도록 `ContainerAttachOptions`에 Logs를 추가했습니다. [#26718](https://github.com/docker/docker/pull/26718)
+ 클라이언트가 더 오래된 서버와 통신할 수 있습니다. [#27745](https://github.com/docker/docker/pull/27745)
* 컨테이너 제거가 진행 중임을 클라이언트 측에서 사용자에게 알립니다. [#26074](https://github.com/docker/docker/pull/26074)
+ /info 엔드포인트에 `Isolation`을 추가했습니다. [#26255](https://github.com/docker/docker/pull/26255)
+ /info 엔드포인트에 `userns`를 추가했습니다. [#27840](https://github.com/docker/docker/pull/27840)
- services 엔드포인트에서 한 번에 둘 이상의 모드를 요청할 수 없습니다. [#26643](https://github.com/docker/docker/pull/26643)
+ 더 세밀하고 안전한 방식으로 마운트를 지정하는 기능을 /containers/create API에 추가했습니다. [#22373](https://github.com/docker/docker/pull/22373)
+ `network ls`와 `volume ls`에 `--format` 플래그를 추가했습니다. [#23475](https://github.com/docker/docker/pull/23475)
* 최상위 `docker inspect` 명령으로 모든 종류의 리소스를 검사할 수 있습니다. [#23614](https://github.com/docker/docker/pull/23614)
+ `docker run`과 `docker create`에서 cpu 리소스를 제어하는 --cpus 플래그를 추가하고, `HostConfig`에 `NanoCPUs`를 추가했습니다. [#27958](https://github.com/docker/docker/pull/27958)
- `docker run` 또는 `docker create`에서 `--entrypoint`를 해제할 수 있습니다. [#23718](https://github.com/docker/docker/pull/23718)
* 일관성을 높이기 위해 `docker image`와 `docker container` 명령을 추가하여 CLI 명령 구조를 재편했습니다. [#26025](https://github.com/docker/docker/pull/26025)
- `service ls` 출력에서 `COMMAND` 열을 제거했습니다. [#28029](https://github.com/docker/docker/pull/28029)
+ `docker events`에 `--format`을 추가했습니다. [#26268](https://github.com/docker/docker/pull/26268)
* `docker node ps`에 노드를 여러 개 지정할 수 있습니다. [#26299](https://github.com/docker/docker/pull/26299)
* `docker images` 출력에서 소수 자릿수를 2자리로 제한했습니다. [#26303](https://github.com/docker/docker/pull/26303)
+ `docker run`에 `--dns-option`을 추가했습니다. [#28186](https://github.com/docker/docker/pull/28186)
+ 컨테이너 커밋 이벤트에 이미지 ID를 추가했습니다. [#28128](https://github.com/docker/docker/pull/28128)
+ docker info에 외부 바이너리 버전을 추가했습니다. [#27955](https://github.com/docker/docker/pull/27955)
+ `docker info` 출력에 `Manager Addresses` 정보를 추가했습니다. [#28042](https://github.com/docker/docker/pull/28042)
+ `docker images`에 새로운 reference 필터를 추가했습니다. [#27872](https://github.com/docker/docker/pull/27872)

### 런타임

+ 실험적 기능을 별도의 빌드로 제공하는 대신 활성화할 수 있는 `--experimental` 데몬 플래그를 추가했습니다. [#27223](https://github.com/docker/docker/pull/27223)
+ 데몬이 종료되기 전에 컨테이너를 정상적으로 중지하기 위한 기본 타임아웃(초)을 지정하는 `--shutdown-timeout` 데몬 플래그를 추가했습니다. [#23036](https://github.com/docker/docker/pull/23036)
+ 개별 컨테이너가 중지될 때까지의 타임아웃 값(초)을 지정하는 `--stop-timeout`을 추가했습니다. [#22566](https://github.com/docker/docker/pull/22566)
+ `$PATH`에 있는 하드코딩된 `docker-proxy`를 사용하는 대신 userland 프록시를 구성할 수 있는 새 데몬 플래그 `--userland-proxy-path`를 추가했습니다. [#26882](https://github.com/docker/docker/pull/26882)
+ 좀비 프로세스를 회수하는 init 프로세스인 [tini](https://github.com/krallin/tini)를 PID 1로 사용하도록 `dockerd`와 `docker run`에 불리언 플래그 `--init`을 추가했습니다. [#26061](https://github.com/docker/docker/pull/26061) [#28037](https://github.com/docker/docker/pull/28037)
+ `docker-init` 바이너리의 경로를 구성할 수 있는 새 데몬 플래그 `--init-path`를 추가했습니다. [#26941](https://github.com/docker/docker/pull/26941)
+ 구성에서 안전하지 않은 레지스트리를 실시간으로 다시 로드하는 기능을 추가했습니다. [#22337](https://github.com/docker/docker/pull/22337)
+ Windows 데몬에 storage-opt size 지원을 추가했습니다. [#23391](https://github.com/docker/docker/pull/23391)
* `docker run --rm`을 클라이언트에서 데몬으로 옮겨 안정성을 개선했습니다.  [#20848](https://github.com/docker/docker/pull/20848)
+ 커널에서 `CONFIG_RT_GROUP_SCHED`가 활성화되어 있을 때 컨테이너가 실시간 스레드를 실행할 수 있도록 `--cpu-rt-period`와 `--cpu-rt-runtime` 플래그 지원을 추가했습니다. [#23430](https://github.com/docker/docker/pull/23430)
* 중지, 일시 중지, 일시 중지 해제를 병렬로 실행할 수 있습니다. [#24761](https://github.com/docker/docker/pull/24761) / [#26778](https://github.com/docker/docker/pull/26778)
* overlay2에 XFS 할당량을 구현했습니다. [#24771](https://github.com/docker/docker/pull/24771)
- `service tasks --filter`의 부분/전체 필터 문제를 수정했습니다. [#24850](https://github.com/docker/docker/pull/24850)
- 엔진을 사용자 네임스페이스 안에서 실행할 수 있습니다. [#25672](https://github.com/docker/docker/pull/25672)
- devicemapper graphdriver를 사용할 때 장치의 지연 제거와 장치 재개 사이에 발생하던 경쟁 상태를 수정했습니다. [#23497](https://github.com/docker/docker/pull/23497)
- Windows에 `docker stats` 지원을 추가했습니다. [#25737](https://github.com/docker/docker/pull/25737)
- `--userns=host`일 때 `--pid=host`와 `--net=host`를 사용할 수 있습니다. [#25771](https://github.com/docker/docker/pull/25771)
+ (실험적) 기본적인 `container`, `image`, `daemon` 작업에 대한 메트릭(Prometheus) 출력을 추가했습니다. [#25820](https://github.com/docker/docker/pull/25820)
- `NetworkDisabled=true`일 때 `docker stats`에서 발생하던 문제를 수정했습니다. [#25905](https://github.com/docker/docker/pull/25905)
+ Windows에 `docker top` 지원을 추가했습니다. [#25891](https://github.com/docker/docker/pull/25891)
+ exec로 실행한 프로세스의 pid를 기록합니다. [#27470](https://github.com/docker/docker/pull/27470)
+ `getent`를 통한 사용자/그룹 조회 지원을 추가했습니다. [#27599](https://github.com/docker/docker/pull/27599)
+ 시스템 리소스 관리를 위한 `df`와 `prune` 하위 명령이 있는 새 `docker system` 명령과 `docker {container,image,volume,network} prune` 하위 명령을 추가했습니다. [#26108](https://github.com/docker/docker/pull/26108) [#27525](https://github.com/docker/docker/pull/27525) / [#27525](https://github.com/docker/docker/pull/27525)
- devicemapper에서 ENOSPC가 발생했을 때 컨테이너를 중지하거나 종료할 수 없던 문제를 xfs max_retries를 0으로 설정하여 수정했습니다. [#26212](https://github.com/docker/docker/pull/26212)
- devicemapper를 사용하는 CentOS에서 `docker cp`가 컨테이너의 볼륨 디렉터리로 복사하지 못하던 문제를 수정했습니다. [#28047](https://github.com/docker/docker/pull/28047)
* overlay(2) graphdriver의 우선순위를 높였습니다. [#27932](https://github.com/docker/docker/pull/27932)
+ 기본값을 재정의하는 seccomp 프로필의 경로를 지정하는 `--seccomp-profile` 데몬 플래그를 추가했습니다. [#26276](https://github.com/docker/docker/pull/26276)
- 데몬에 `--default-ulimit`이 설정되어 있을 때 `docker inspect`에 표시되는 ulimit을 수정했습니다. [#26405](https://github.com/docker/docker/pull/26405)
- 오래된 커널에서 빌드 중 발생하는 overlay 문제의 임시 해결책을 추가했습니다. [#28138](https://github.com/docker/docker/pull/28138)
+ `docker exec -t`에 `TERM` 환경 변수를 추가했습니다. [#26461](https://github.com/docker/docker/pull/26461)
* `docker kill` 실행 시 컨테이너의 `--stop-signal` 설정을 따릅니다. [#26464](https://github.com/docker/docker/pull/26464)

### Swarm 모드

+ 시크릿 관리를 추가했습니다. [#27794](https://github.com/docker/docker/pull/27794)
+ 서비스 옵션(호스트 이름, 마운트, 환경 변수)의 템플릿 지원을 추가했습니다. [#28025](https://github.com/docker/docker/pull/28025)
* `docker service inspect --pretty` 출력에 엔드포인트 모드를 표시합니다. [#26906](https://github.com/docker/docker/pull/26906)
* 태스크 이름의 서비스 ID를 줄여 `docker service ps` 출력을 보기 쉽게 만들었습니다. [#28088](https://github.com/docker/docker/pull/28088)
* `docker node ps`의 기본값을 현재 노드로 설정했습니다. [#25214](https://github.com/docker/docker/pull/25214)
+ service create에 `--dns`, -`-dns-opt`, `--dns-search`를 추가했습니다. [#27567](https://github.com/docker/docker/pull/27567)
+ `docker service update`에 `--force`를 추가했습니다. [#27596](https://github.com/docker/docker/pull/27596)
+ `docker service create`와 `docker service update`에 `--health-*`와 `--no-healthcheck` 플래그를 추가했습니다. [#27369](https://github.com/docker/docker/pull/27369)
+ `docker service ps`에 `-q`를 추가했습니다. [#27654](https://github.com/docker/docker/pull/27654)
* `docker service ls`에 전역 서비스의 수를 표시합니다. [#27710](https://github.com/docker/docker/pull/27710)
- `docker service update`에서 `--name` 플래그를 제거했습니다. 이 플래그는 `docker service create`에서만 작동하므로 `update` 명령에서 제거했습니다. [#26988](https://github.com/docker/docker/pull/26988)
- 일시적인 네트워킹 문제로 워커 노드가 복구되지 못하던 문제를 수정했습니다. [#26646](https://github.com/docker/docker/issues/26646)
* 상태를 인식하는 로드 밸런싱과 DNS 레코드 지원을 추가했습니다. [#27279](https://github.com/docker/docker/pull/27279)
+ `docker service create`에 `--hostname`을 추가했습니다. [#27857](https://github.com/docker/docker/pull/27857)
+ `docker service create`에 `--host`를, `docker service update`에 `--host-add`와 `--host-rm`을 추가했습니다. [#28031](https://github.com/docker/docker/pull/28031)
+ `docker service create`/`update`에 `--tty` 플래그를 추가했습니다. [#28076](https://github.com/docker/docker/pull/28076)
* 매니저에서 보이는 노드 IP 주소를 자동으로 감지하고 저장하고 노출합니다. [#27910](https://github.com/docker/docker/pull/27910)
* 매니저 키와 raft 데이터를 저장 시 암호화합니다. [#27967](https://github.com/docker/docker/pull/27967)
+ `docker service update`에 `--update-max-failure-ratio`, `--update-monitor`, `--rollback` 플래그를 추가했습니다. [#26421](https://github.com/docker/docker/pull/26421)
- 컨테이너 안에서 실행하는 `docker swarm init`의 주소 자동 검색 문제를 수정했습니다. [#26457](https://github.com/docker/docker/pull/26457)
+ (실험적) 서비스의 로그를 보는 `docker service logs` 명령을 추가했습니다. [#28089](https://github.com/docker/docker/pull/28089)
+ `docker service create`와 `update`에서 이미지를 다이제스트로 고정합니다. [#28173](https://github.com/docker/docker/pull/28173)
* `docker node rm --force`와 `docker swarm leave --force`에 짧은(`-f`) 플래그를 추가했습니다. [#28196](https://github.com/docker/docker/pull/28196)
+ Raft 스냅샷을 사용자 지정하는 옵션(`--max-snapshots`, `--snapshot-interval`)을 추가했습니다. [#27997](https://github.com/docker/docker/pull/27997)
- 이미지가 다이제스트로 고정되어 있으면 다시 풀하지 않습니다. [#28265](https://github.com/docker/docker/pull/28265)
+ Windows에서 Swarm 모드를 지원합니다. [#27838](https://github.com/docker/docker/pull/27838)
+ 서비스의 호스트 이름을 업데이트할 수 있습니다. [#28771](https://github.com/docker/docker/pull/28771)
+ v2 플러그인을 지원합니다. [#29433](https://github.com/docker/docker/pull/29433)
+ 서비스에 콘텐츠 신뢰를 추가했습니다. [#29469](https://github.com/docker/docker/pull/29469)

### 볼륨

+ 볼륨에 레이블 지원을 추가했습니다. [#21270](https://github.com/docker/docker/pull/21270)
+ 레이블로 볼륨을 필터링하는 기능을 추가했습니다. [#25628](https://github.com/docker/docker/pull/25628)
* 이미 삭제된 볼륨의 데이터를 강제로 제거하는 `--force` 플래그를 `docker volume rm`에 추가했습니다. [#23436](https://github.com/docker/docker/pull/23436)
* 볼륨을 만들 때 사용한 모든 옵션을 표시하도록 `docker volume inspect`를 개선했습니다. [#26671](https://github.com/docker/docker/pull/26671)
* 로컬 NFS 볼륨에서 호스트 이름을 확인하는 기능을 추가했습니다. [#27329](https://github.com/docker/docker/pull/27329)

### 보안

- 컨테이너에서 공유되는 볼륨의 selinux 레이블 지정을 수정했습니다. [#23024](https://github.com/docker/docker/pull/23024)
- apparmor로 `/sys/firmware/**`에 대한 접근을 금지합니다. [#26618](https://github.com/docker/docker/pull/26618)

### 사용 중단

- `docker daemon` 명령을 사용 중단으로 표시했습니다. 데몬이 별도의 바이너리(`dockerd`)로 옮겨졌으므로 이 바이너리를 대신 사용해야 합니다. [#26834](https://github.com/docker/docker/pull/26834)
- 버전이 지정되지 않은 API 엔드포인트를 사용 중단했습니다. [#28208](https://github.com/docker/docker/pull/28208)
- 지원 플랫폼에서 Ubuntu 15.10(Wily Werewolf)을 제거했습니다. Ubuntu 15.10은 EOL이며 더 이상 업데이트를 받지 않습니다. [#27042](https://github.com/docker/docker/pull/27042)
- 지원 플랫폼에서 Fedora 22를 제거했습니다. Fedora 22는 EOL이며 더 이상 업데이트를 받지 않습니다. [#27432](https://github.com/docker/docker/pull/27432)
- 지원 플랫폼에서 Fedora 23을 제거했습니다. Fedora 23은 EOL이며 더 이상 업데이트를 받지 않습니다. [#29455](https://github.com/docker/docker/pull/29455)
- `docker pull`의 `repo:shortid` 구문을 사용 중단했습니다. [#27207](https://github.com/docker/docker/pull/27207)
- overlay와 overlay2 스토리지 드라이버에서 `d_type`이 없는 기반 파일 시스템을 사용 중단했습니다. [#27433](https://github.com/docker/docker/pull/27433)
- Dockerfile의 `MAINTAINER`를 사용 중단했습니다. [#25466](https://github.com/docker/docker/pull/25466)
- `/images/json` 엔드포인트의 `filter` 매개변수를 사용 중단했습니다. [#27872](https://github.com/docker/docker/pull/27872)
- 중복된 엔진 레이블 설정을 사용 중단했습니다. [#24533](https://github.com/docker/docker/pull/24533)
- `NetworkSettings`의 "최상위" 네트워크 정보를 사용 중단했습니다. [#28437](https://github.com/docker/docker/pull/28437)

## 1.12.6 (2017-01-10)

!!! important "Important"

    Docker 1.12는 rpm 기반 설치(RHEL, Fedora, CentOS, Oracle Linux 7 포함)를 위한 업데이트된 systemd 유닛 파일과 함께 제공됩니다. 이전 버전의 Docker에서 업그레이드할 때 다음에 해당하면 업그레이드 과정에서 업데이트된 버전의 유닛 파일이 자동으로 설치되지 않거나 `docker service`가 시작되지 않을 수 있습니다.

    - systemd 유닛 파일(`/usr/lib/systemd/system/docker.service`)에 로컬 변경 사항이 있는 경우
    - systemd 드롭인 파일이 있고 `ExecStart` 지시문에 `-H fd://`가 포함된 경우

`docker service`를 시작하면 다음 오류가 발생합니다.

```text
Failed to start docker.service: Unit docker.socket failed to load: No such file or directory.
```

또는

```text
no sockets found via socket activation: make sure the service was started by systemd.
```

이 문제를 해결하려면 다음과 같이 하세요.

- 현재 버전의 유닛 파일을 백업하고, 파일을 [docker 1.12와 함께 제공되는 버전](https://raw.githubusercontent.com/docker/docker/v1.12.0/contrib/init/systemd/docker.service.rpm)으로 교체합니다.
- `/usr/lib/systemd/system/docker.service` 파일에 `Requires=docker.socket` 지시문이 있으면 제거합니다.
- `ExecStart` 지시문에서 `-H fd://`를 제거합니다(기본 유닛 파일과 존재하는 모든 드롭인 파일에서).

변경한 후 `sudo systemctl daemon-reload`와 `sudo systemctl restart docker`를 실행하여 변경 사항을 다시 로드하고 docker 데몬을 (다시) 시작합니다.

!!! note "Note"

    Docker 1.12.5는 `--ipv6` 옵션을 지정할 때 IPv6 서브넷이 제공되었는지, 또는 IPAM 드라이버가 서브넷을 제공할 수 있는지를 올바르게 검증합니다.

현재 `--fixed-cidr-v6` 옵션을 지정하지 *않고* `--ipv6` 옵션을 사용하고 있다면 Docker 데몬이 다음 메시지와 함께 시작을 거부합니다.

```text
Error starting daemon: Error initializing network controller: Error creating
                       default "bridge" network: failed to parse pool request
                       for address space "LocalDefault" pool " subpool ":
                       could not find an available, non-overlapping IPv6 address
                       pool among the defaults to assign to the network
```

이 오류를 해결하려면 `--ipv6` 플래그를 제거하거나(Docker 1.12.3 이하와 같은 동작을 유지하려는 경우), `--fixed-cidr-v6` 플래그의 값으로 IPv6 서브넷을 제공하세요.

마찬가지로 IPv6 `--subnet`을 제공하지 않고 기본 IPAM 드라이버로 네트워크를 만들 때 `--ipv6` 플래그를 지정하면 다음 메시지와 함께 네트워크 생성이 실패합니다.

```text
Error response from daemon: failed to parse pool request for address space
                            "LocalDefault" pool "" subpool "": could not find an
                            available, non-overlapping IPv6 address pool among
                            the defaults to assign to the network
```

이 문제를 해결하려면 `--ipv6` 플래그를 제거하거나(Docker 1.12.3 이하와 같은 동작을 유지하려는 경우), `--subnet` 플래그의 값으로 IPv6 서브넷을 제공하세요.

IPv6 서브넷의 자동 할당을 지원하는 외부 IPAM 드라이버를 사용하면 네트워크 생성이 성공합니다.

### 런타임

- runC 권한 상승 문제를 수정했습니다(CVE-2016-9962).

## 1.12.5 (2016-12-15)

!!! important "Important"

    Docker 1.12는 rpm 기반 설치(RHEL, Fedora, CentOS, Oracle Linux 7 포함)를 위한 업데이트된 systemd 유닛 파일과 함께 제공됩니다. 이전 버전의 Docker에서 업그레이드할 때 다음에 해당하면 업그레이드 과정에서 업데이트된 버전의 유닛 파일이 자동으로 설치되지 않거나 `docker service`가 시작되지 않을 수 있습니다.

    - systemd 유닛 파일(`/usr/lib/systemd/system/docker.service`)에 로컬 변경 사항이 있는 경우
    - systemd 드롭인 파일이 있고 `ExecStart` 지시문에 `-H fd://`가 포함된 경우

`docker service`를 시작하면 다음 오류가 발생합니다.

```text
Failed to start docker.service: Unit docker.socket failed to load: No such file or directory.
```

또는

```text
no sockets found via socket activation: make sure the service was started by systemd.
```

이 문제를 해결하려면 다음과 같이 하세요.

- 현재 버전의 유닛 파일을 백업하고, 파일을 [docker 1.12와 함께 제공되는 버전](https://raw.githubusercontent.com/docker/docker/v1.12.0/contrib/init/systemd/docker.service.rpm)으로 교체합니다.
- `/usr/lib/systemd/system/docker.service` 파일에 `Requires=docker.socket` 지시문이 있으면 제거합니다.
- `ExecStart` 지시문에서 `-H fd://`를 제거합니다(기본 유닛 파일과 존재하는 모든 드롭인 파일에서).

변경한 후 `sudo systemctl daemon-reload`와 `sudo systemctl restart docker`를 실행하여 변경 사항을 다시 로드하고 docker 데몬을 (다시) 시작합니다.

!!! note "Note"

    Docker 1.12.5는 `--ipv6` 옵션을 지정할 때 IPv6 서브넷이 제공되었는지, 또는 IPAM 드라이버가 서브넷을 제공할 수 있는지를 올바르게 검증합니다.

현재 `--fixed-cidr-v6` 옵션을 지정하지 *않고* `--ipv6` 옵션을 사용하고 있다면 Docker 데몬이 다음 메시지와 함께 시작을 거부합니다.

```text
Error starting daemon: Error initializing network controller: Error creating
                       default "bridge" network: failed to parse pool request
                       for address space "LocalDefault" pool " subpool ":
                       could not find an available, non-overlapping IPv6 address
                       pool among the defaults to assign to the network
```

이 오류를 해결하려면 `--ipv6` 플래그를 제거하거나(Docker 1.12.3 이하와 같은 동작을 유지하려는 경우), `--fixed-cidr-v6` 플래그의 값으로 IPv6 서브넷을 제공하세요.

마찬가지로 IPv6 `--subnet`을 제공하지 않고 기본 IPAM 드라이버로 네트워크를 만들 때 `--ipv6` 플래그를 지정하면 다음 메시지와 함께 네트워크 생성이 실패합니다.

```text
Error response from daemon: failed to parse pool request for address space
                            "LocalDefault" pool "" subpool "": could not find an
                            available, non-overlapping IPv6 address pool among
                            the defaults to assign to the network
```

이 문제를 해결하려면 `--ipv6` 플래그를 제거하거나(Docker 1.12.3 이하와 같은 동작을 유지하려는 경우), `--subnet` 플래그의 값으로 IPv6 서브넷을 제공하세요.

IPv6 서브넷의 자동 할당을 지원하는 외부 IPAM 드라이버를 사용하면 네트워크 생성이 성공합니다.

### 런타임

- stdin 닫기 이벤트를 전송할 때의 경쟁 상태를 수정했습니다. [#29424](https://github.com/docker/docker/pull/29424)

### 네트워킹

- 이전 docker 버전에서 `--ipv6`를 사용하고 ipv6 `--subnet` 없이 네트워크를 만든 경우 docker network ls에서 발생하던 패닉을 수정했습니다. [#29416](https://github.com/docker/docker/pull/29416)

### Contrib

- Darwin에서의 컴파일을 수정했습니다. [#29370](https://github.com/docker/docker/pull/29370)

## 1.12.4 (2016-12-12)

!!! important "Important"

    Docker 1.12는 rpm 기반 설치(RHEL, Fedora, CentOS, Oracle Linux 7 포함)를 위한 업데이트된 systemd 유닛 파일과 함께 제공됩니다. 이전 버전의 Docker에서 업그레이드할 때 다음에 해당하면 업그레이드 과정에서 업데이트된 버전의 유닛 파일이 자동으로 설치되지 않거나 `docker service`가 시작되지 않을 수 있습니다.

    - systemd 유닛 파일(`/usr/lib/systemd/system/docker.service`)에 로컬 변경 사항이 있는 경우
    - systemd 드롭인 파일이 있고 `ExecStart` 지시문에 `-H fd://`가 포함된 경우

`docker service`를 시작하면 다음 오류가 발생합니다.

```text
Failed to start docker.service: Unit docker.socket failed to load: No such file or directory.
```

또는

```text
no sockets found via socket activation: make sure the service was started by systemd.
```

이 문제를 해결하려면 다음과 같이 하세요.

- 현재 버전의 유닛 파일을 백업하고, 파일을 [docker 1.12와 함께 제공되는 버전](https://raw.githubusercontent.com/docker/docker/v1.12.0/contrib/init/systemd/docker.service.rpm)으로 교체합니다.
- `/usr/lib/systemd/system/docker.service` 파일에 `Requires=docker.socket` 지시문이 있으면 제거합니다.
- `ExecStart` 지시문에서 `-H fd://`를 제거합니다(기본 유닛 파일과 존재하는 모든 드롭인 파일에서).

변경한 후 `sudo systemctl daemon-reload`와 `sudo systemctl restart docker`를 실행하여 변경 사항을 다시 로드하고 docker 데몬을 (다시) 시작합니다.

### 런타임

- 볼륨 메타데이터가 제거되지 않던 문제를 수정했습니다. [#29083](https://github.com/docker/docker/pull/29083)
- 컨테이너 잠금을 계속 잡고 있지 않도록 스트림을 비동기로 닫습니다. [#29050](https://github.com/docker/docker/pull/29050)
- 새로 만든 컨테이너 볼륨의 selinux 레이블을 수정했습니다. [#29050](https://github.com/docker/docker/pull/29050)
- 호스트 이름 유효성 검사를 제거했습니다. [#28990](https://github.com/docker/docker/pull/28990)
- IO 경쟁 상태로 인한 교착 상태를 수정했습니다. [#29095](https://github.com/docker/docker/pull/29095) [#29141](https://github.com/docker/docker/pull/29141)
- 컨테이너가 다시 시작 중이면 빈 통계를 반환합니다. [#29150](https://github.com/docker/docker/pull/29150)
- 볼륨 저장소 잠금을 수정했습니다. [#29151](https://github.com/docker/docker/pull/29151)
- API에서 일관된 상태 코드를 반환하도록 했습니다. [#29150](https://github.com/docker/docker/pull/29150)
- overlay2에서 opaque 디렉터리 권한이 잘못되던 문제를 수정했습니다. [#29093](https://github.com/docker/docker/pull/29093)
- `docker pull`에서 플러그인 콘텐츠를 감지하면 오류를 표시하고 종료합니다. [#29297](https://github.com/docker/docker/pull/29297)

### Swarm 모드

* Swarmkit을 업데이트했습니다. [#29047](https://github.com/docker/docker/pull/29047)

    - orchestrator/global: 업데이트 시 발생하던 교착 상태를 수정했습니다. [docker/swarmkit#1760](https://github.com/docker/swarmkit/pull/1760)
    - 리더 전환 시 기존 네트워크의 vxlan id를 유지합니다. [docker/swarmkit#1773](https://github.com/docker/swarmkit/pull/1773)

- 이름이 "default"가 아닌 swarm 사양을 거부합니다. [#29152](https://github.com/docker/docker/pull/29152)

### 네트워킹

* libnetwork를 업데이트했습니다. [#29004](https://github.com/docker/docker/pull/29004) [#29146](https://github.com/docker/docker/pull/29146)

    - 내장 DNS에서 발생하던 패닉을 수정했습니다. [docker/libnetwork#1561](https://github.com/docker/libnetwork/pull/1561)
    - 전역 범위 네트워크에 --link-local-ip를 전달할 때 발생하던 언마셜링 패닉을 수정했습니다. [docker/libnetwork#1564](https://github.com/docker/libnetwork/pull/1564)
    - 네트워크 플러그인이 nil StaticRoutes를 반환할 때 발생하던 패닉을 수정했습니다. [docker/libnetwork#1563](https://github.com/docker/libnetwork/pull/1563)
    - `osl.(*networkNamespace).DeleteNeighbor`에서 발생하던 패닉을 수정했습니다. [docker/libnetwork#1555](https://github.com/docker/libnetwork/pull/1555)
    - swarm 네트워킹의 동시 맵 읽기/쓰기에서 발생하던 패닉을 수정했습니다. [docker/libnetwork#1570](https://github.com/docker/libnetwork/pull/1570)
    * 컨테이너 안에서 docker를 실행할 때 암호화된 네트워크를 사용할 수 있습니다. [docker/libnetwork#1502](https://github.com/docker/libnetwork/pull/1502)
    - IPv6 풀의 자동 할당을 차단하지 않습니다. [docker/libnetwork#1538](https://github.com/docker/libnetwork/pull/1538)
    - netlink 호출에 타임아웃을 설정합니다. [docker/libnetwork#1557](https://github.com/docker/libnetwork/pull/1557)
    - 네트워킹 로컬 저장소의 타임아웃을 1분으로 늘렸습니다. [docker/libkv#140](https://github.com/docker/libkv/pull/140)
    - `libnetwork.(*sandbox).execFunc`에서 발생하던 패닉을 수정했습니다. [docker/libnetwork#1556](https://github.com/docker/libnetwork/pull/1556)
    - 내부 네트워크에서 icc=false를 따릅니다. [docker/libnetwork#1525](https://github.com/docker/libnetwork/pull/1525)

### 로깅

* syslog 로그 드라이버를 업데이트했습니다. [#29150](https://github.com/docker/docker/pull/29150)

### Contrib

- fedora에서 설치하기 전에 "dnf upgrade"를 실행합니다. [#29150](https://github.com/docker/docker/pull/29150)
- RPM 패키지에 build-date를 다시 추가했습니다. [#29150](https://github.com/docker/docker/pull/29150)
- 배포판 코드 이름을 구분할 수 있도록 deb 패키지 파일 이름에 배포판이 포함되게 변경했습니다. [#27829](https://github.com/docker/docker/pull/27829)

## 1.12.3 (2016-10-26)

!!! important "Important"

    Docker 1.12는 rpm 기반 설치(RHEL, Fedora, CentOS, Oracle Linux 7 포함)를 위한 업데이트된 systemd 유닛 파일과 함께 제공됩니다. 이전 버전의 Docker에서 업그레이드할 때 다음에 해당하면 업그레이드 과정에서 업데이트된 버전의 유닛 파일이 자동으로 설치되지 않거나 Docker 서비스가 시작되지 않을 수 있습니다.

    - systemd 유닛 파일(`/usr/lib/systemd/system/docker.service`)에 로컬 변경 사항이 있는 경우
    - systemd 드롭인 파일이 있고 `ExecStart` 지시문에 `-H fd://`가 포함된 경우

`docker service`를 시작하면 다음 오류가 발생합니다.

```text
Failed to start docker.service: Unit docker.socket failed to load: No such file or directory.
```

또는

```text
no sockets found via socket activation: make sure the service was started by systemd.
```

이 문제를 해결하려면 다음과 같이 하세요.

- 현재 버전의 유닛 파일을 백업하고, 파일을 [docker 1.12와 함께 제공되는 버전](https://raw.githubusercontent.com/docker/docker/v1.12.0/contrib/init/systemd/docker.service.rpm)으로 교체합니다.
- `/usr/lib/systemd/system/docker.service` 파일에 `Requires=docker.socket` 지시문이 있으면 제거합니다.
- `ExecStart` 지시문에서 `-H fd://`를 제거합니다(기본 유닛 파일과 존재하는 모든 드롭인 파일에서).

변경한 후 `sudo systemctl daemon-reload`와 `sudo systemctl restart docker`를 실행하여 변경 사항을 다시 로드하고 docker 데몬을 (다시) 시작합니다.

### 런타임

- 컨테이너의 ambient capability 사용을 수정했습니다(CVE-2016-8867). [#27610](https://github.com/docker/docker/pull/27610)
- Windows용 libcontainerd에서 교착 상태를 방지합니다. [#27136](https://github.com/docker/docker/pull/27136)
- CopyFileWithTar의 오류 보고를 수정했습니다. [#27075](https://github.com/docker/docker/pull/27075)
* 컨테이너를 다시 시작하면 상태 확인 상태를 starting으로 재설정합니다. [#27387](https://github.com/docker/docker/pull/27387)
* 스토리지 디렉터리에서 공유 마운트 전파를 올바르게 처리합니다. [#27609](https://github.com/docker/docker/pull/27609)
- docker exec를 수정했습니다. [#27610](https://github.com/docker/docker/pull/27610)
- containerd 이벤트 로그와의 하위 호환성을 수정했습니다. [#27693](https://github.com/docker/docker/pull/27693)

### Swarm 모드

- restart-policy 변환을 수정했습니다. [#27062](https://github.com/docker/docker/pull/27062)
* Swarmkit을 업데이트했습니다. [#27554](https://github.com/docker/docker/pull/27554)
* 이미 다시 시작된 태스크를 또다시 시작하지 않습니다. [docker/swarmkit#1305](https://github.com/docker/swarmkit/pull/1305)
* 서로 다른 프로토콜을 사용하면 게시된 포트의 중복을 허용합니다. [docker/swarmkit#1632](https://github.com/docker/swarmkit/pull/1632)
* 서비스에 무작위로 할당된 게시 포트를 여러 개 허용합니다. [docker/swarmkit#1657](https://github.com/docker/swarmkit/pull/1657)
- 초기화 시점에 할당이 일어날 때 발생하던 패닉을 수정했습니다. [docker/swarmkit#1651](https://github.com/docker/swarmkit/pull/1651)

### 네트워킹

* libnetwork를 업데이트했습니다. [#27559](https://github.com/docker/docker/pull/27559)
- 샌드박스를 문자열로 직렬화할 때의 경쟁 상태를 수정했습니다. [docker/libnetwork#1495](https://github.com/docker/libnetwork/pull/1495)
- 삭제 중 발생하던 경쟁 상태를 수정했습니다. [docker/libnetwork#1503](https://github.com/docker/libnetwork/pull/1503)
* 브리지 드라이버에서 연결을 철회할 때 엔드포인트 포트 정보를 재설정합니다. [docker/libnetwork#1504](https://github.com/docker/libnetwork/pull/1504)
- 네트워킹 코드의 교착 상태를 수정했습니다. [docker/libnetwork#1507](https://github.com/docker/libnetwork/pull/1507)
- 로드 밸런서 상태의 경쟁 상태를 수정했습니다. [docker/libnetwork#1512](https://github.com/docker/libnetwork/pull/1512)

### 로깅

* fluent-logger-golang을 v1.2.1로 업데이트했습니다. [#27474](https://github.com/docker/docker/pull/27474)

### Contrib

* armhf ubuntu-trusty용 buildtags를 업데이트했습니다. [#27327](https://github.com/docker/docker/pull/27327)
* armhf용 runc buildtags에 AppArmor를 추가했습니다. [#27421](https://github.com/docker/docker/pull/27421)

## 1.12.2 (2016-10-11)

!!! important "Important"

    Docker 1.12는 rpm 기반 설치(RHEL, Fedora, CentOS, Oracle Linux 7 포함)를 위한 업데이트된 systemd 유닛 파일과 함께 제공됩니다. 이전 버전의 Docker에서 업그레이드할 때 다음에 해당하면 업그레이드 과정에서 업데이트된 버전의 유닛 파일이 자동으로 설치되지 않거나 `docker service`가 시작되지 않을 수 있습니다.

    - systemd 유닛 파일(`/usr/lib/systemd/system/docker.service`)에 로컬 변경 사항이 있는 경우
    - systemd 드롭인 파일이 있고 `ExecStart` 지시문에 `-H fd://`가 포함된 경우

`docker service`를 시작하면 다음 오류가 발생합니다.

```text
Failed to start docker.service: Unit docker.socket failed to load: No such file or directory.
```

또는

```text
no sockets found via socket activation: make sure the service was started by systemd.
```

이 문제를 해결하려면 다음과 같이 하세요.

- 현재 버전의 유닛 파일을 백업하고, 파일을 [docker 1.12와 함께 제공되는 버전](https://raw.githubusercontent.com/docker/docker/v1.12.0/contrib/init/systemd/docker.service.rpm)으로 교체합니다.
- `/usr/lib/systemd/system/docker.service` 파일에 `Requires=docker.socket` 지시문이 있으면 제거합니다.
- `ExecStart` 지시문에서 `-H fd://`를 제거합니다(기본 유닛 파일과 존재하는 모든 드롭인 파일에서).

변경한 후 `sudo systemctl daemon-reload`와 `sudo systemctl restart docker`를 실행하여 변경 사항을 다시 로드하고 docker 데몬을 (다시) 시작합니다.

### 런타임

- `docker ps`를 필터링할 때 경쟁 상태로 인해 발생하던 패닉을 수정했습니다. [#26049](https://github.com/docker/docker/pull/26049)
* aufs 스토리지 드라이버를 사용할 때 "Unable to remove filesystem" 오류를 방지하는 재시도 로직을 구현했습니다. [#26536](https://github.com/docker/docker/pull/26536)
* `dm.use_deferred_removal`이 활성화되어 있으면 devicemapper가 장치 심볼릭 링크를 제거하지 않도록 합니다. [#24740](https://github.com/docker/docker/pull/24740)
- 유효하지 않은 옵션으로 명령을 실행했을 때 CLI가 올바른 종료 코드를 반환하지 않던 문제를 수정했습니다. [#26777](https://github.com/docker/docker/pull/26777)
- 상태 확인의 stdout / stderr 처리 버그로 인해 발생하던 패닉을 수정했습니다. [#26507](https://github.com/docker/docker/pull/26507)
- exec의 자식 프로세스 처리를 수정했습니다. [#26874](https://github.com/docker/docker/pull/26874)
- HEALTHCHECK CMD의 exec 형식을 수정했습니다. [#26208](https://github.com/docker/docker/pull/26208)

### 네트워킹

- armv5에서 데몬을 시작할 때 발생하던 패닉을 수정했습니다. [#24315](https://github.com/docker/docker/issues/24315)
* libnetwork를 벤더링했습니다. [#26879](https://github.com/docker/docker/pull/26879) [#26953](https://github.com/docker/docker/pull/26953)
* 에이전트 참가 실패 시 너무 일찍 반환하지 않습니다. [docker/libnetwork#1473](https://github.com/docker/libnetwork/pull/1473)
- 서비스가 게시한 포트의 정리 문제를 수정했습니다. [docker/libetwork#1432](https://github.com/docker/libnetwork/pull/1432) [docker/libnetwork#1433](https://github.com/docker/libnetwork/pull/1433)
* 일시적인 가십(gossip) 실패에서 올바르게 복구합니다. [docker/libnetwork#1446](https://github.com/docker/libnetwork/pull/1446)
* 노드 이름 충돌을 피하도록 가십 클러스터에 알려진 노드 이름을 명확히 구분합니다. [docker/libnetwork#1451](https://github.com/docker/libnetwork/pull/1451)
* 가십에 사용자가 제공한 수신 주소를 따릅니다.  [docker/libnetwork#1460](https://github.com/docker/libnetwork/pull/1460)
* 같은 호스트에 있는 서비스 간에 게시된 포트를 통해 접근할 수 있습니다. [docker/libnetwork#1398](https://github.com/docker/libnetwork/pull/1398)
* ingress 샌드박스 이름을 무작위 id에서 `ingress_sbox`로 변경했습니다. [docker/libnetwork#1449](https://github.com/docker/libnetwork/pull/1449)
- ingress 네트워크에서 서비스 검색을 비활성화했습니다. [docker/libnetwork#1489](https://github.com/docker/libnetwork/pull/1489)

### Swarm 모드

* 노드가 클러스터에 참가할 때 노드 주소의 원격 감지를 수정했습니다. [#26211](https://github.com/docker/docker/pull/26211)
* SwarmKit을 벤더링했습니다. [#26765](https://github.com/docker/docker/pull/26765)
* 상태 업데이트에 실패한 후 세션을 다시 연결합니다. [docker/swarmkit#1539](https://github.com/docker/swarmkit/pull/1539)
- 발생할 수 있던 raft 교착 상태를 수정했습니다. [docker/swarmkit#1537](https://github.com/docker/swarmkit/pull/1537)
- 엔드포인트가 없는 상태로 서비스를 업데이트할 때 발생하던 패닉과 엔드포인트 누수를 수정했습니다. [docker/swarmkit#1481](https://github.com/docker/swarmkit/pull/1481)
* `service create` 또는 `service update`에서 같은 포트를 두 번 게시하면 오류를 표시합니다. [docker/swarmkit#1495](https://github.com/docker/swarmkit/pull/1495)
- 서비스의 변경 사항이 감지되지 않아 서비스가 업데이트되지 않던 문제를 수정했습니다. [docker/swarmkit#1497](https://github.com/docker/swarmkit/pull/1497)
- ingress 네트워크에서 서비스를 만들 수 없습니다. [docker/swarmkit#1600](https://github.com/docker/swarmkit/pull/1600)

### Contrib

* `docker daemon` 대신 `dockerd`를 사용하도록 debian sysv-init 스크립트를 업데이트했습니다. [#25869](https://github.com/docker/docker/pull/25869)
* MacOS Sierra에서 docker 클라이언트를 실행할 때의 안정성을 개선했습니다. [#26875](https://github.com/docker/docker/pull/26875)
- debian stretch에서의 설치를 수정했습니다. [#27184](https://github.com/docker/docker/pull/27184)

### Windows

- ConEmu에서 docker 클라이언트를 실행할 때 화살표 탐색이 작동하지 않던 문제를 수정했습니다. [#25578](https://github.com/docker/docker/pull/25578)

## 1.12.1 (2016-08-18)

!!! important "Important"

    Docker 1.12는 rpm 기반 설치(RHEL, Fedora, CentOS, Oracle Linux 7 포함)를 위한 업데이트된 systemd 유닛 파일과 함께 제공됩니다. 이전 버전의 Docker에서 업그레이드할 때 다음에 해당하면 업그레이드 과정에서 업데이트된 버전의 유닛 파일이 자동으로 설치되지 않거나 `docker service`가 시작되지 않을 수 있습니다.

    - systemd 유닛 파일(`/usr/lib/systemd/system/docker.service`)에 로컬 변경 사항이 있는 경우
    - systemd 드롭인 파일이 있고 `ExecStart` 지시문에 `-H fd://`가 포함된 경우

`docker service`를 시작하면 다음 오류가 발생합니다.

```text
Failed to start docker.service: Unit docker.socket failed to load: No such file or directory.
```

또는

```text
no sockets found via socket activation: make sure the service was started by systemd.
```

이 문제를 해결하려면 다음과 같이 하세요.

- 현재 버전의 유닛 파일을 백업하고, 파일을 [docker 1.12와 함께 제공되는 버전](https://raw.githubusercontent.com/docker/docker/v1.12.0/contrib/init/systemd/docker.service.rpm)으로 교체합니다.
- `/usr/lib/systemd/system/docker.service` 파일에 `Requires=docker.socket` 지시문이 있으면 제거합니다.
- `ExecStart` 지시문에서 `-H fd://`를 제거합니다(기본 유닛 파일과 존재하는 모든 드롭인 파일에서).

변경한 후 `sudo systemctl daemon-reload`와 `sudo systemctl restart docker`를 실행하여 변경 사항을 다시 로드하고 docker 데몬을 (다시) 시작합니다.

### 클라이언트

* `node inspect --pretty`에 `Joined at` 정보를 추가했습니다. [#25512](https://github.com/docker/docker/pull/25512)
- `service inspect`에서 발생하던 충돌을 수정했습니다. [#25454](https://github.com/docker/docker/pull/25454)
- `service update --env-add`가 의도대로 작동하지 않던 문제를 수정했습니다. [#25427](https://github.com/docker/docker/pull/25427)
- `service update --publish-add`가 의도대로 작동하지 않던 문제를 수정했습니다. [#25428](https://github.com/docker/docker/pull/25428)
- `service update --network-add`와 `service update --network-rm` 플래그를 제거했습니다. 이 기능은 1.12에서 아직 구현되지 않았지만 1.12.0에서 실수로 클라이언트에 추가되었기 때문입니다. [#25646](https://github.com/docker/docker/pull/25646)

### Contrib

+ Debian Jessie, Ubuntu Trusty, Raspbian Jessie용 공식 ARM 설치를 제공합니다. [#24815](https://github.com/docker/docker/pull/24815) [#25591](https://github.com/docker/docker/pull/25637)
- 배포판/버전별 selinux 정책을 추가하여 Fedora 24와 Oracle Linux에서 설치가 성공하지 못하던 문제를 수정했습니다. [#25334](https://github.com/docker/docker/pull/25334) [#25593](https://github.com/docker/docker/pull/25593)

### 네트워킹

- Swarm 모드에서 Docker 오버레이 드라이버를 사용할 때 호스트 이름으로 컨테이너에 접근할 수 없던 문제를 수정했습니다. [#25603](https://github.com/docker/docker/pull/25603) [#25648](https://github.com/docker/docker/pull/25648)
- 포트를 게시한 서비스에서 무작위로 발생하던 네트워크 문제를 수정했습니다. [#25603](https://github.com/docker/docker/pull/25603)
- 규모를 줄였다가 늘린 후 서비스 간 통신이 불안정하던 문제를 수정했습니다. [#25603](https://github.com/docker/docker/pull/25603)
- 노드의 모든 태스크를 제거했다가 다시 추가하면 다른 서비스와의 연결이 끊기던 문제를 수정했습니다. [#25603](https://github.com/docker/docker/pull/25603)
- 시작에 실패한 태스크가 경쟁 상태를 일으켜 실제 오류를 가리는 `network xxx not found` 오류가 발생하던 문제를 수정했습니다. [#25550](https://github.com/docker/docker/pull/25550)
- RFC 2782에 따른 형식이 아닌 SRV 레코드를 사용하는 외부 서비스를 위해 SRV 레코드의 유효성 검사를 완화했습니다. [#25739](https://github.com/docker/docker/pull/25739)

### 플러그인(실험적)

* 데몬 이벤트가 플러그인 수명 주기 이벤트를 수신하도록 했습니다. [#24760](https://github.com/docker/docker/pull/24760)
* 플러그인을 활성화하기 전에 플러그인 상태를 확인합니다. [#25033](https://github.com/docker/docker/pull/25033)
- `plugin rm` 실행 시 파일 시스템에서 플러그인 루트를 제거합니다. [#25187](https://github.com/docker/docker/pull/25187)
- 플러그인이 둘 이상 설치되어 있을 때 교착 상태를 방지합니다. [#25384](https://github.com/docker/docker/pull/25384)

### 런타임

* 데몬 로그에서 참가 토큰을 가립니다. [#25346](https://github.com/docker/docker/pull/25346)
- `docker ps --filter`를 사용하면 결과가 더 이상 생성 시간순으로 정렬되지 않던 문제를 수정했습니다. [#25387](https://github.com/docker/docker/pull/25387)
- 여러 충돌을 수정했습니다. [#25053](https://github.com/docker/docker/pull/25053)

### 보안

* 호스트의 정보 유출을 방지하기 위해 가려진 경로 목록에 `/proc/timer_list`를 추가했습니다. [#25630](https://github.com/docker/docker/pull/25630)
* `--cap-add DAC_READ_SEARCH`를 함께 추가하거나 seccomp 필터링을 비활성화할 필요 없이 `--cap-add SYS_ADMIN`만으로 systemd를 실행할 수 있습니다. [#25567](https://github.com/docker/docker/pull/25567)

### Swarm

- 쿼럼을 잃은 후 swarm이 새 리더를 선출하는 과정에서 멈출 수 있던 문제를 수정했습니다. [#25055](https://github.com/docker/docker/issues/25055)
- 리더 장애 조치 후 컨테이너가 원치 않게 다시 스케줄링되던 문제를 수정했습니다. [#25017](https://github.com/docker/docker/issues/25017)
- swarm 루트 CA 키를 P256 곡선으로 변경했습니다. [swarmkit#1376](https://github.com/docker/swarmkit/pull/1376)
- swarm에서 노드를 강제로 제거할 수 있습니다. [#25159](https://github.com/docker/docker/pull/25159)
- 노드가 swarm을 떠날 때 발생하던 연결 누수를 수정했습니다. [swarmkit/#1277](https://github.com/docker/swarmkit/pull/1277)
- 더 큰 시계 오차를 허용하도록 swarm 인증서의 날짜를 한 시간 앞당깁니다. [swarmkit/#1243](https://github.com/docker/swarmkit/pull/1243)
- 스케줄링할 수 없는 태스크가 많을 때 CPU 사용률이 높아지지 않도록 합니다. [swarmkit/#1287](https://github.com/docker/swarmkit/pull/1287)
- 전역 태스크가 시작되지 않던 문제를 수정했습니다. [swarmkit/#1295](https://github.com/docker/swarmkit/pull/1295)
- raft 로그를 가비지 컬렉션합니다. [swarmkit/#1327](https://github.com/docker/swarmkit/pull/1327)

### 볼륨

- 데몬을 다시 시작한 후에도 로컬 볼륨 옵션을 유지합니다. [#25316](https://github.com/docker/docker/pull/25316)
- 볼륨을 마운트 해제할 때 마운트 ID가 반환되지 않던 문제를 수정했습니다. [#25333](https://github.com/docker/docker/pull/25333)
- 볼륨 마운트가 의도치 않게 바인드 마운트를 만들 수 있던 문제를 수정했습니다. [#25309](https://github.com/docker/docker/pull/25309)
- `docker service create --mount type=bind,...`가 이제 소스 경로를 만드는 대신 그 경로가 존재하는지 올바르게 검증합니다. [#25494](https://github.com/docker/docker/pull/25494)

## 1.12.0 (2016-07-28)

!!! important "Important"

    Docker 1.12.0은 rpm 기반 설치(RHEL, Fedora, CentOS, Oracle Linux 7 포함)를 위한 업데이트된 systemd 유닛 파일과 함께 제공됩니다. 이전 버전의 Docker에서 업그레이드할 때 다음에 해당하면 업그레이드 과정에서 업데이트된 버전의 유닛 파일이 자동으로 설치되지 않거나 `docker service`가 시작되지 않을 수 있습니다.

    - systemd 유닛 파일(`/usr/lib/systemd/system/docker.service`)에 로컬 변경 사항이 있는 경우
    - systemd 드롭인 파일이 있고 `ExecStart` 지시문에 `-H fd://`가 포함된 경우

`docker service`를 시작하면 다음 오류가 발생합니다.

```text
Failed to start docker.service: Unit docker.socket failed to load: No such file or directory.
```

또는

```text
no sockets found via socket activation: make sure the service was started by systemd.
```

이 문제를 해결하려면 다음과 같이 하세요.

- 현재 버전의 유닛 파일을 백업하고, 파일을 [docker 1.12와 함께 제공되는 버전](https://raw.githubusercontent.com/docker/docker/v1.12.0/contrib/init/systemd/docker.service.rpm)으로 교체합니다.
- `/usr/lib/systemd/system/docker.service` 파일에 `Requires=docker.socket` 지시문이 있으면 제거합니다.
- `ExecStart` 지시문에서 `-H fd://`를 제거합니다(기본 유닛 파일과 존재하는 모든 드롭인 파일에서).

변경한 후 `sudo systemctl daemon-reload`와 `sudo systemctl restart docker`를 실행하여 변경 사항을 다시 로드하고 docker 데몬을 (다시) 시작합니다.

!!! important "Important"

    Docker 1.12부터 Linux `docker` 설치에는 `dockerd`와 `docker-proxy`라는 두 개의 바이너리가 추가됩니다. `docker`를 설치하는 스크립트가 있다면 그에 맞게 업데이트하세요.

### 빌더

+ 사용자 정의 상태 확인을 지원하는 새로운 `HEALTHCHECK` Dockerfile 명령어를 추가했습니다. [#23218](https://github.com/docker/docker/pull/23218)
+ Dockerfile에서 명령에 셸 형식을 사용할 때의 기본 셸을 지정하는 새로운 `SHELL` Dockerfile 명령어를 추가했습니다. [#22489](https://github.com/docker/docker/pull/22489)
+ Dockerfile에 있는 파일 경로의 플랫폼별 구문 분석을 지원하는 `#escape=` Dockerfile 지시문을 추가했습니다. [#22268](https://github.com/docker/docker/pull/22268)
+ `.dockerignore`에 주석 지원을 추가했습니다. [#23111](https://github.com/docker/docker/pull/23111)
* Dockerfile에서 UTF-8을 지원합니다. [#23372](https://github.com/docker/docker/pull/23372)
* `Dockerfile`과 `.dockerignore`에 UTF-8 BOM 바이트가 있으면 건너뜁니다. [#23234](https://github.com/docker/docker/pull/23234)
* Windows: Linux와 일치하도록 `ARG`를 지원합니다. [#22508](https://github.com/docker/docker/pull/22508)
- 브리지 네트워크가 비활성화된 데몬을 사용하여 빌드할 때의 오류 메시지를 수정했습니다. [#22932](https://github.com/docker/docker/pull/22932)

### Contrib

* Centos 7과 Oracle Linux 7에서 seccomp를 활성화했습니다. [#22344](https://github.com/docker/docker/pull/22344)
- 공유 마운트 전파를 허용하도록 systemd 유닛에서 MountFlags를 제거했습니다. [#22806](https://github.com/docker/docker/pull/22806)

### 배포

+ 네트워크 연결이 여러 다운로드/업로드를 지원하지 않는 상황에 유용한 `--max-concurrent-downloads`와 `--max-concurrent-uploads` 데몬 플래그를 추가했습니다. [#22445](https://github.com/docker/docker/pull/22445)
* 레지스트리 작업이 이제 `ALL_PROXY` 환경 변수를 따릅니다. [#22316](https://github.com/docker/docker/pull/22316)
* `docker load` 실행 시 사용자에게 더 많은 정보를 제공합니다. [#23377](https://github.com/docker/docker/pull/23377)
* 푸시하고 풀한 이미지의 레지스트리 다이제스트 메타데이터를 항상 저장합니다. [#23996](https://github.com/docker/docker/pull/23996)

### 로깅

+ Syslog 로깅 드라이버가 이제 DGRAM 소켓을 지원합니다. [#21613](https://github.com/docker/docker/pull/21613)
+ 로그 태그도 표시하는 `--details` 옵션을 `docker logs`에 추가했습니다. [#21889](https://github.com/docker/docker/pull/21889)
+ syslog 로거가 환경 변수와 레이블에 접근할 수 있습니다. [#21724](https://github.com/docker/docker/pull/21724)
+ syslog 타임스탬프에 마이크로초 해상도를 사용할 수 있는 추가 syslog-format 옵션 `rfc5424micro`를 제공합니다. [#21844](https://github.com/docker/docker/pull/21844)
* 컨테이너를 만들 때 데몬의 로그 옵션을 상속합니다. [#21153](https://github.com/docker/docker/pull/21153)
* 사용자가 접두사를 변경할 수 있도록 로그 메시지 태그에서 `docker/` 접두사를 제거하고 `{{.DaemonName}}`으로 대체했습니다. [#22384](https://github.com/docker/docker/pull/22384)

### 네트워킹

+ IPVS를 사용하는 가상 IP 기반 내부 및 ingress 로드 밸런싱을 내장했습니다. [#23361](https://github.com/docker/docker/pull/23361)
+ ingress 오버레이 네트워크를 사용하는 라우팅 메시를 추가했습니다. [#23361](https://github.com/docker/docker/pull/23361)
+ 암호화된 컨트롤 플레인과 데이터 플레인을 사용하는 안전한 다중 호스트 오버레이 네트워킹을 추가했습니다. [#23361](https://github.com/docker/docker/pull/23361)
+ MacVlan 드라이버가 실험적 단계를 벗어났습니다. [#23524](https://github.com/docker/docker/pull/23524)
+ `network ls`에 `driver` 필터를 추가했습니다. [#22319](https://github.com/docker/docker/pull/22319)
+ `docker ps --filter`에 `network` 필터를 추가했습니다. [#23300](https://github.com/docker/docker/pull/23300)
+ 컨테이너의 링크 로컬 주소를 지정하는 `--link-local-ip` 플래그를 `create`, `run`, `network connect`에 추가했습니다. [#23415](https://github.com/docker/docker/pull/23415)
+ 네트워크 레이블 필터 지원을 추가했습니다. [#21495](https://github.com/docker/docker/pull/21495)
* Swarm 모드의 오버레이 네트워킹에서 외부 KV 저장소 의존성을 제거했습니다.  [#23361](https://github.com/docker/docker/pull/23361)
* 컨테이너의 짧은 ID를 기본 네트워크 별칭으로 추가했습니다. [#21901](https://github.com/docker/docker/pull/21901)
* `run` 옵션 `--dns`와 `--net=host`가 더 이상 상호 배타적이지 않습니다. [#22408](https://github.com/docker/docker/pull/22408)
- 생성된 이름을 가진 컨테이너의 이름을 바꿀 때 발생하던 DNS 문제를 수정했습니다. [#22716](https://github.com/docker/docker/pull/22716)
- inspect 출력과의 불일치를 해결하기 위해 `network inspect -f {{.Id}}`와 `network inspect -f {{.ID}}`를 모두 허용합니다. [#23226](https://github.com/docker/docker/pull/23226)

### 플러그인(실험적)

+ `install`, `enable`, `disable`, `rm`, `inspect`, `set` 하위 명령으로 플러그인을 관리하는 새로운 `plugin` 명령을 추가했습니다. [#23446](https://github.com/docker/docker/pull/23446)

### 원격 API(v1.24)와 클라이언트

+ 바이너리를 `docker`(클라이언트)와 `dockerd`(데몬) 두 개로 나누었습니다. [#20639](https://github.com/docker/docker/pull/20639)
+ `docker images --filter`에 `before`와 `since` 필터를 추가했습니다. [#22908](https://github.com/docker/docker/pull/22908)
+ `docker search`에 `--limit` 옵션을 추가했습니다. [#23107](https://github.com/docker/docker/pull/23107)
+ `docker search`에 `--filter` 옵션을 추가했습니다. [#22369](https://github.com/docker/docker/pull/22369)
+ `docker info` 출력에 보안 옵션을 추가했습니다. [#21172](https://github.com/docker/docker/pull/21172) [#23520](https://github.com/docker/docker/pull/23520)
+ `docker info` 출력에 안전하지 않은 레지스트리를 추가했습니다. [#20410](https://github.com/docker/docker/pull/20410)
+ TLS 사용자 정보로 Docker 권한 부여를 확장했습니다. [#21556](https://github.com/docker/docker/pull/21556)
+ devicemapper: `docker info`를 통해 Minimum Thin Pool Free Space를 노출합니다. [#21945](https://github.com/docker/docker/pull/21945)
* 오류가 발생하면 API가 이제 JSON 객체를 반환하여 일관성이 높아졌습니다. [#22880](https://github.com/docker/docker/pull/22880)
- `docker run -i --restart`가 종료 시 멈추지 않도록 합니다. [#22777](https://github.com/docker/docker/pull/22777)
- 호스트 이름 유효성 검사에서 API와 CLI의 불일치를 수정했습니다. [#21641](https://github.com/docker/docker/pull/21641)
- `stats`의 크기 형식을 HumanSize에서 BytesSize로 변경하여 불일치를 수정했습니다. [#21773](https://github.com/docker/docker/pull/21773)
- authz: 요청이 거부되면 금지됨 종료 코드(403)를 반환합니다. [#22448](https://github.com/docker/docker/pull/22448)
- Windows: tty 관련 표시 문제를 수정했습니다. [#23878](https://github.com/docker/docker/pull/23878)

### 런타임

+ 사용자 영역 프록시를 별도의 바이너리(`docker-proxy`)로 분리했습니다 [#23312](https://github.com/docker/docker/pull/23312)
+ 데몬이 종료되어도 컨테이너를 계속 실행하고 데몬이 시작되면 다시 제어하는 `--live-restore` 데몬 플래그를 추가했습니다 [#23213](https://github.com/docker/docker/pull/23213)
+ OCI 호환 런타임을 추가하고(`--add-runtime` 데몬 플래그) `create`와 `run`에서 `--runtime`으로 선택할 수 있습니다 [#22983](https://github.com/docker/docker/pull/22983)
+ 여러 하위 디렉터리를 지원하는 Linux 4.0 이상용 새 `overlay2` 그래프 드라이버를 추가했습니다 [#22126](https://github.com/docker/docker/pull/22126)
+ 새로운 이미지 load/save 이벤트를 추가했습니다 [#22137](https://github.com/docker/docker/pull/22137)
+ systemd를 통해 데몬 구성을 다시 불러오는 기능을 추가했습니다 [#22446](https://github.com/docker/docker/pull/22446)
+ btrfs의 디스크 할당량 지원을 추가했습니다 [#19651](https://github.com/docker/docker/pull/19651)
+ zfs의 디스크 할당량 지원을 추가했습니다 [#21946](https://github.com/docker/docker/pull/21946)
+ `docker run --pid=container:<id>` 지원을 추가했습니다 [#22481](https://github.com/docker/docker/pull/22481)
+ 기본 seccomp 프로필을 선택한 capability에 맞췄습니다 [#22554](https://github.com/docker/docker/pull/22554)
+ 데몬이 구성을 다시 불러올 때 발생하는 `daemon reload` 이벤트를 추가했습니다 [#22590](https://github.com/docker/docker/pull/22590)
+ 실행 추적을 바이너리 형식으로 보여 주는 `trace` 기능을 pprof 프로파일러에 추가했습니다 [#22715](https://github.com/docker/docker/pull/22715)
+ `detach` 이벤트를 추가했습니다 [#22898](https://github.com/docker/docker/pull/22898)
+ `--sysctl`로 sysctl을 설정하는 기능을 추가했습니다 [#19265](https://github.com/docker/docker/pull/19265)
+ devicemapper에서 `size`를 설정할 수 있는 `--storage-opt` 플래그를 `create`와 `run`에 추가했습니다 [#19367](https://github.com/docker/docker/pull/19367)
+ 기본값이 `-500`인 `--oom-score-adjust` 데몬 플래그를 추가하여 데몬이 컨테이너보다 먼저 종료될 가능성을 줄였습니다 [#24516](https://github.com/docker/docker/pull/24516)
* `run`, `build`, `create`, `update`에서 `--cpu-shares`의 짧은 별칭 `-c`의 사용 중단을 취소했습니다 [#22621](https://github.com/docker/docker/pull/22621)
* eCryptfs 마운트에서 aufs와 overlay 그래프 드라이버를 사용하지 못하게 했습니다 [#23121](https://github.com/docker/docker/pull/23121)
- tmpfs 마운트 순서 문제를 수정했습니다 [#22329](https://github.com/docker/docker/pull/22329)
- 생성만 된 컨테이너가 더 이상 `docker ps -a -f exited=0`에 표시되지 않습니다 [#21947](https://github.com/docker/docker/pull/21947)
- 컨테이너가 "Removal In Progress" 상태에서 멈추는 문제를 수정했습니다 [#22423](https://github.com/docker/docker/pull/22423)
- run/create에서 명령을 지정하지 않으면 HTTP 400 대신 500을 반환하던 버그를 수정했습니다 [#22762](https://github.com/docker/docker/pull/22762)
- `--detach-keys`에서 분리 키의 접두사와 일치하는 입력이 보존되지 않던 버그를 수정했습니다 [#22943](https://github.com/docker/docker/pull/22943)
- `--privileged` 모드를 사용하면 이제 SELinux 레이블 지정이 비활성화됩니다 [#22993](https://github.com/docker/docker/pull/22993)
- `/etc/hosts`, `/etc/resolv.conf`, `/etc/hostname`을 컨테이너에 볼륨으로 마운트하면 더 이상 SELinux 레이블을 다시 지정하지 않습니다 [#22993](https://github.com/docker/docker/pull/22993)
- 마운트 옵션과 관련해 `--tmpfs` 동작이 일관되지 않던 문제를 수정했습니다 [#22438](https://github.com/docker/docker/pull/22438)
- 시작할 때 데몬이 멈추는 문제를 수정했습니다 [#23148](https://github.com/docker/docker/pull/23148)
- journald를 다시 시작할 때 일부 경우 docker가 비정상 종료되지 않도록 SIGPIPE 이벤트를 무시합니다 [#22460](https://github.com/docker/docker/pull/22460)
- 오류가 발생해도 컨테이너가 통계 목록에서 제거되지 않습니다 [#20835](https://github.com/docker/docker/pull/20835)
- 데몬이 다시 시작될 때의 `on-failure` 재시작 정책을 수정했습니다 [#20853](https://github.com/docker/docker/pull/20853)
- 컨테이너가 다른 컨테이너의 네트워크를 사용할 때 발생하던 `stats` 문제를 수정했습니다 [#21904](https://github.com/docker/docker/pull/21904)

### Swarm 모드

+ `init`, `join`, `join-token`, `leave`, `update` 하위 명령으로 스웜을 관리하는 새 `swarm` 명령을 추가했습니다 [#23361](https://github.com/docker/docker/pull/23361) [#24823](https://github.com/docker/docker/pull/24823)
+ `create`, `inspect`, `update`, `rm`, `ps` 하위 명령으로 스웜 전체 서비스를 관리하는 새 `service` 명령을 추가했습니다 [#23361](https://github.com/docker/docker/pull/23361) [#25140](https://github.com/docker/docker/pull/25140)
+ `accept`, `promote`, `demote`, `inspect`, `update`, `ps`, `ls`, `rm` 하위 명령으로 노드를 관리하는 새 `node` 명령을 추가했습니다 [#23361](https://github.com/docker/docker/pull/23361) [#25140](https://github.com/docker/docker/pull/25140)
+ (실험적) 다중 서비스 애플리케이션을 관리하고 배포하는 새 `stack`과 `deploy` 명령을 추가했습니다 [#23522](https://github.com/docker/docker/pull/23522) [#25140](https://github.com/docker/docker/pull/25140)

### 볼륨

+ 로컬 및 전역 볼륨 범위 지원을 추가했습니다(네트워크 범위와 유사) [#22077](https://github.com/docker/docker/pull/22077)
+ 볼륨 드라이버가 `Status` 필드를 제공할 수 있습니다 [#21006](https://github.com/docker/docker/pull/21006)
+ 볼륨의 이름/드라이버 필터 지원을 추가했습니다 [#21361](https://github.com/docker/docker/pull/21361)
* 볼륨 드라이버가 두 호출자를 구분할 수 있도록 마운트/마운트 해제 작업이 이제 불투명 ID를 받습니다 [#21015](https://github.com/docker/docker/pull/21015)
- 특수한 경우에 볼륨을 제거하지 못하던 문제를 수정했습니다 [#22103](https://github.com/docker/docker/pull/22103)
- Windows: Linux와 동일하게 호스트 경로를 자동으로 생성하도록 했습니다 [#22094](https://github.com/docker/docker/pull/22094)

### 사용 중단

* 환경 변수 `DOCKER_CONTENT_TRUST_OFFLINE_PASSPHRASE`와 `DOCKER_CONTENT_TRUST_TAGGING_PASSPHRASE`의 이름을
    각각 `DOCKER_CONTENT_TRUST_ROOT_PASSPHRASE`와 `DOCKER_CONTENT_TRUST_REPOSITORY_PASSPHRASE`로 변경했습니다 [#22574](https://github.com/docker/docker/pull/22574)
* 사용 중단된 `syslog-tag`, `gelf-tag`, `fluentd-tag` 로그 옵션을 제거했습니다. 더 범용적인 `tag` 옵션을 사용하세요 [#22620](https://github.com/docker/docker/pull/22620)
* API로 컨테이너를 시작할 때 HostConfig를 전달하는 사용 중단된 기능을 제거했습니다 [#22570](https://github.com/docker/docker/pull/22570)
* docker tag에서 사용 중단된 `-f`/`--force` 플래그를 제거했습니다 [#23090](https://github.com/docker/docker/pull/23090)
* 사용 중단된 `/containers/<id|name>/copy` 엔드포인트를 제거했습니다 [#22149](https://github.com/docker/docker/pull/22149)
* 사용 중단된 `docker ps` 플래그 `--since`와 `--before`를 제거했습니다 [#22138](https://github.com/docker/docker/pull/22138)
* 인수 3개를 받는 `docker import`의 이전 형식을 사용 중단했습니다 [#23273](https://github.com/docker/docker/pull/23273)

## 1.11.2 (2016-05-31)

### 네트워킹

- 비정상적으로 다시 시작할 때 오버레이 네트워크에 오래된 엔드포인트가 남는 문제를 수정했습니다 ([#23015](https://github.com/docker/docker/pull/23015))
- `docker inspect/ps/port`가 잘못된 포트를 보고할 수 있던 문제를 수정했습니다 ([#22997](https://github.com/docker/docker/pull/22997))

### 런타임

- `docker build`를 실행할 때 발생할 수 있던 패닉을 수정했습니다 ([#23032](https://github.com/docker/docker/pull/23032))
- `--user` 매개변수의 해석을 수정했습니다 ([#22998](https://github.com/docker/docker/pull/22998))
- 컨테이너 통계가 올바르게 보고되지 않던 버그를 수정했습니다 ([#22955](https://github.com/docker/docker/pull/22955))
- 데몬을 다시 시작한 후 컨테이너를 다시 시작할 수 없던 문제를 수정했습니다 ([#22947](https://github.com/docker/docker/pull/22947))
- Ubuntu 16.04에서 32비트 바이너리를 실행할 때의 문제를 수정했습니다 ([#22922](https://github.com/docker/docker/pull/22922))
- 이미지 삭제와 컨테이너 연결(attach) 시 발생할 수 있던 교착 상태를 수정했습니다 ([#22918](https://github.com/docker/docker/pull/22918))
- 컨테이너화된 클러스터 저장소에 의존하는 컨테이너가 데몬을 다시 시작한 후 시작되지 않던 문제를 수정했습니다 ([#22561](https://github.com/docker/docker/pull/22561))
- CentOS에서 devicemapper를 사용할 때 `docker ps`가 멈추던 문제를 수정했습니다 ([#22168](https://github.com/docker/docker/pull/22168), [#23067](https://github.com/docker/docker/pull/23067))
- devicemapper를 사용할 때 컨테이너에 `docker exec`를 실행할 수 없던 버그를 수정했습니다 ([#22168](https://github.com/docker/docker/pull/22168), [#23067](https://github.com/docker/docker/pull/23067))

## 1.11.1 (2016-04-26)

### 배포

- schema2 매니페스트의 미디어 유형이 `application/vnd.docker.container.image.v1+json`이 되도록 수정했습니다 ([#21949](https://github.com/docker/docker/pull/21949))

### 문서

+ 1.11.0에서 도입된 변경 사항에 대해 누락된 API 문서를 추가했습니다 ([#22048](https://github.com/docker/docker/pull/22048))

### 빌더

* `docker build`에 인수로 전달한 레이블을 처리된 `Dockerfile` 끝에 암시적 `LABEL` 명령으로 추가합니다 ([#22184](https://github.com/docker/docker/pull/22184))

### 네트워킹

- DNS 쿼리를 전달할 때 발생하던 패닉을 수정했습니다 ([#22261](https://github.com/docker/docker/pull/22261))
- 사용자 정의 네트워크를 사용할 때 OS 스레드가 잘못된 네트워크 네임스페이스에 놓일 수 있던 문제를 수정했습니다 ([#22261](https://github.com/docker/docker/pull/22261))

### 런타임

- 구성 파일로 레이블 구성을 다시 불러올 수 없던 버그를 수정했습니다 ([#22299](https://github.com/docker/docker/pull/22299))
- 컨테이너가 `/var/run`을 마운트하면 다른 컨테이너를 제거할 수 없던 회귀를 수정했습니다 ([#22256](https://github.com/docker/docker/pull/22256))
- `memory-swap`과 `memory` 값을 함께 업데이트할 수 없던 문제를 수정했습니다 ([#22255](https://github.com/docker/docker/pull/22255))
- `serveraddress`를 제공하지 않으면 `/auth` 엔드포인트가 이를 초기화하지 않던 1.11.0의 회귀를 수정했습니다 ([#22254](https://github.com/docker/docker/pull/22254))
- 예약된 다시 시작을 취소할 때 누락되었던 컨테이너 임시 파일 정리를 추가했습니다 ([#22237](https://github.com/docker/docker/pull/22237))
- 재시작 정책을 지정하지 않았을 때 표시되던 불안감을 주는 오류 메시지를 제거했습니다 ([#21993](https://github.com/docker/docker/pull/21993))
- json 사양으로 플러그인을 활성화할 때 발생하던 패닉을 수정했습니다 ([#22191](https://github.com/docker/docker/pull/22191))
- 컨테이너가 10초 이상 실행된 경우 지연 시간을 올바르게 초기화하도록 재시작 백오프 로직을 수정했습니다 ([#22125](https://github.com/docker/docker/pull/22125))
- 컨테이너 다시 시작이 취소될 때 표시되던 오류 메시지를 제거했습니다 ([#22123](https://github.com/docker/docker/pull/22123))
- `docker`가 `docker exec` 후에 올바르게 정리하지 않던 문제를 수정했습니다 ([#22121](https://github.com/docker/docker/pull/22121))
- `docker stats` 명령을 동시에 처리할 때 발생할 수 있던 패닉을 수정했습니다 ([#22120](https://github.com/docker/docker/pull/22120))`
- 존재하지 않는 호스트 디렉터리 자동 생성의 사용 중단을 되돌렸습니다 ([#22065](https://github.com/docker/docker/pull/22065))
- 데몬을 종료할 때 표시되던 오해의 소지가 있는 rpc 오류를 숨깁니다 ([#22058](https://github.com/docker/docker/pull/22058))

## 1.11.0 (2016-04-13)

!!! important "Important"

    Docker 1.11부터 Linux용 Docker 설치는 4개의 바이너리(`docker`, [`docker-containerd`](https://github.com/docker/containerd), [`docker-containerd-shim`](https://github.com/docker/containerd), [`docker-runc`](https://github.com/opencontainers/runc))로 구성됩니다. `docker`가 단일 정적 바이너리라고 가정하는 스크립트가 있다면 반드시 업데이트하세요. 그 외에 데몬과 상호 작용하는 방식은 동일하며, 다른 바이너리의 사용은 드러나지 않습니다. Windows용 Docker 설치는 여전히 단일 바이너리 `docker.exe`입니다.

### 빌더

- `WORKDIR` 명령을 처리할 때 Docker가 올바른 uid/gid를 사용하지 않던 버그를 수정했습니다 ([#21033](https://github.com/docker/docker/pull/21033))
- userns를 사용하는 복사 작업에서 적절한 uid/gid를 사용하지 않던 버그를 수정했습니다 ([#20782](https://github.com/docker/docker/pull/20782), [#21162](https://github.com/docker/docker/pull/21162))

### 클라이언트

* 보안 옵션에서 `:` 구분자의 사용을 중단했습니다. 대신 `=`를 사용해야 합니다 ([#21232](https://github.com/docker/docker/pull/21232))
+ 이제 `pull`, `build`, `push`, `login`, `search` 작업 시 클라이언트 사용자 에이전트를 레지스트리에 전달합니다 ([#21306](https://github.com/docker/docker/pull/21306), [#21373](https://github.com/docker/docker/pull/21373))
* API로 도메인 이름과 호스트 이름을 따로 설정할 수 있습니다 ([#20200](https://github.com/docker/docker/pull/20200))
* 이제 docker info가 커널 버전이나 운영 체제를 감지할 수 없으면 사용자에게 경고합니다 ([#21128](https://github.com/docker/docker/pull/21128))
- `docker stats --no-stream` 출력이 모두 0일 수 있던 문제를 수정했습니다 ([#20803](https://github.com/docker/docker/pull/20803))
- 새로 시작한 일부 컨테이너가 실행 중인 `docker stats` 명령에 나타나지 않던 버그를 수정했습니다 ([#20792](https://github.com/docker/docker/pull/20792))
* linux-cgo 터미널에서 더 이상 후처리가 활성화되지 않습니다 ([#20587](https://github.com/docker/docker/pull/20587))
- 이제 [RFC1123](https://tools.ietf.org/html/rfc1123)을 준수하지 않는 `--hostname` 값은 거부됩니다 ([#20566](https://github.com/docker/docker/pull/20566))
+ Docker에서 SOCKS 프록시를 사용할 수 있습니다 ([#20366](https://github.com/docker/docker/pull/20366), [#18373](https://github.com/docker/docker/pull/18373))
+ 이제 Docker가 외부 자격 증명 저장소를 지원합니다 ([#20107](https://github.com/docker/docker/pull/20107))
* 이제 `docker ps`로 컨테이너 안에 마운트된 볼륨 목록을 표시할 수 있습니다 ([#20017](https://github.com/docker/docker/pull/20017))
* 이제 `docker info`가 Docker의 루트 디렉터리 위치도 보고합니다 ([#19986](https://github.com/docker/docker/pull/19986))
- 이제 Docker는 빈 사용자 이름으로 로그인하는 것을 금지합니다(공백은 제거됨) ([#19806](https://github.com/docker/docker/pull/19806))
* 이제 Docker 이벤트 속성이 키 순으로 정렬됩니다 ([#19761](https://github.com/docker/docker/pull/19761))
* `docker ps`는 더 이상 중지된 컨테이너의 노출된 포트를 표시하지 않습니다 ([#19483](https://github.com/docker/docker/pull/19483))
- 이제 save/export 명령이 실패하면 Docker가 뒷정리를 합니다 ([#17849](https://github.com/docker/docker/pull/17849))
* Docker load에서 진행률 표시줄을 표시할 수 있습니다 ([#17329](https://github.com/docker/docker/pull/17329), [#120078](https://github.com/docker/docker/pull/20078))

### 배포

- 레이어가 0개인 이미지를 풀할 때 발생하던 패닉을 수정했습니다 ([#21222](https://github.com/docker/docker/pull/21222))
- 토큰 서비스가 잘못 구성된 레지스트리에 푸시하는 동안 오류가 나면 발생할 수 있던 패닉을 수정했습니다 ([#21212](https://github.com/docker/docker/pull/21212))
+ 이제 신뢰할 수 있는 푸시를 할 때 모든 1단계 위임 역할에 서명합니다 ([#21046](https://github.com/docker/docker/pull/21046))
+ 레지스트리의 OAuth 지원을 추가했습니다 ([#20970](https://github.com/docker/docker/pull/20970))
* 이제 `docker login`은 [docker/distribution](https://github.com/docker/distribution)의 구현을 사용하여 토큰을 처리합니다 ([#20832](https://github.com/docker/docker/pull/20832))
* `docker login`은 더 이상 이메일을 입력하라고 요청하지 않습니다 ([#20565](https://github.com/docker/docker/pull/20565))
* 이제 사용할 수 있는 기본 인증 자격 증명이 없으면 Docker가 레지스트리 V1으로 대체합니다 ([#20241](https://github.com/docker/docker/pull/20241))
* 이제 Docker는 네트워크 오류나 타임아웃이 발생한 후 중단된 지점부터 레이어 다운로드를 재개하려고 시도합니다 ([#19840](https://github.com/docker/docker/pull/19840))
- 저장소 간 푸시에서 생성되는 매니페스트의 mediaType을 수정했습니다 ([#19509](https://github.com/docker/docker/pull/19509))
- Content Trust가 활성화된 경우 이미지를 풀할 때 docker가 추가 푸시 자격 증명을 요청하던 문제를 수정했습니다 ([#20382](https://github.com/docker/docker/pull/20382))

### 로깅

- journald 로그 드라이버의 경쟁 상태를 수정했습니다 ([#21311](https://github.com/docker/docker/pull/21311))
* 이제 Docker syslog 드라이버가 로그를 내보낼 때 RFC-5424 형식을 사용합니다 ([#20121](https://github.com/docker/docker/pull/20121))
* 이제 Docker GELF 로그 드라이버에서 `gelf-compression-type`과 `gelf-compression-level` 옵션으로 압축 알고리즘과 수준을 지정할 수 있습니다 ([#19831](https://github.com/docker/docker/pull/19831))
* Docker 데몬에서 `--raw-logs` 옵션으로 색상 없는 로그를 출력할 수 있습니다 ([#19794](https://github.com/docker/docker/pull/19794))
+ 이제 Windows 플랫폼의 Docker에 `etwlogs`라는 ETW(Event Tracing in Windows) 로깅 드라이버가 포함됩니다 ([#19689](https://github.com/docker/docker/pull/19689))
* Journald 로그 드라이버에서 태그를 처리할 수 있습니다 ([#19564](https://github.com/docker/docker/pull/19564))
+ fluentd 로그 드라이버에 `fluentd-address`, `fluentd-buffer-limit`, `fluentd-retry-wait`, `fluentd-max-retries`, `fluentd-async-connect` 옵션을 추가했습니다 ([#19439](https://github.com/docker/docker/pull/19439))
+ Docker에서 새로운 `gcplogs` 로깅 드라이버로 Google Cloud에 로그를 보낼 수 있습니다. ([#18766](https://github.com/docker/docker/pull/18766))

### 기타

+ 연결된 이미지를 `docker save`로 함께 저장하면 이후 `docker load`가 부모/자식 관계를 올바르게 복원합니다 ([#21385](https://github.com/docker/docker/pull/21385))
+ OpenBSD용 Docker CLI 빌드 지원을 추가했습니다 ([#21325](https://github.com/docker/docker/pull/21325))
+ 이제 네트워크, 볼륨, 이미지를 생성할 때 레이블을 적용할 수 있습니다 ([#21270](https://github.com/docker/docker/pull/21270))
* 이제 `dockremap`이 시스템 사용자로 생성됩니다 ([#21266](https://github.com/docker/docker/pull/21266))
- 몇 가지 응답 본문 누수를 수정했습니다 ([#21258](https://github.com/docker/docker/pull/21258))
- 이제 systemd에서 서비스로 실행할 때 Docker가 자신의 프로세스 cgroup을 올바르게 관리합니다 ([#20633](https://github.com/docker/docker/pull/20633))
* 이제 `docker info`가 cgroup KernelMemory 값을 보고하거나, 지원되지 않으면 경고를 표시합니다 ([#20863](https://github.com/docker/docker/pull/20863))
* 이제 `docker info`가 사용 중인 cgroup 드라이버도 보고합니다 ([#20388](https://github.com/docker/docker/pull/20388))
* 이제 PowerShell에서 Docker 자동 완성을 사용할 수 있습니다 ([#19894](https://github.com/docker/docker/pull/19894))
* `dockerinit`이 없어졌습니다 ([#19490](https://github.com/docker/docker/pull/19490),[#19851](https://github.com/docker/docker/pull/19851))
+ arm64에서 Docker를 빌드하는 지원을 추가했습니다 ([#19013](https://github.com/docker/docker/pull/19013))
+ 네이티브 Windows Docker 설치에서 docker.exe를 빌드하는 실험적 지원을 추가했습니다 ([#18348](https://github.com/docker/docker/pull/18348))

### 네트워킹

- 노드를 클러스터에서 강제로 제거할 때 발생하던 패닉을 수정했습니다 ([#21671](https://github.com/docker/docker/pull/21671))
- Swarm 클러스터에서 컨테이너를 시작할 때 발생하던 "error creating vxlan interface" 오류를 수정했습니다 ([#21671](https://github.com/docker/docker/pull/21671))
* 이제 `docker network inspect`는 활성 컨테이너가 있는지와 관계없이 모든 엔드포인트를 보고합니다 ([#21160](https://github.com/docker/docker/pull/21160))
+ MacVlan과 IPVlan 네트워크 드라이버의 실험적 지원을 추가했습니다 ([#21122](https://github.com/docker/docker/pull/21122))
* 이제 `docker network ls` 출력이 네트워크 이름순으로 정렬됩니다 ([#20383](https://github.com/docker/docker/pull/20383))
- 예약된 이름 `default`로 네트워크를 생성할 수 있던 버그를 수정했습니다 ([#19431](https://github.com/docker/docker/pull/19431))
* `docker network inspect`가 네트워크가 내부 네트워크인지 여부를 반환합니다 ([#19357](https://github.com/docker/docker/pull/19357))
+ 네트워크를 생성할 때 명시적 옵션으로 IPv6를 제어합니다(`docker network create --ipv6`). 이 설정은 `docker network inspect`에 새로운 `EnableIPv6` 필드로 표시됩니다 ([#17513](https://github.com/docker/docker/pull/17513))
* 내장 DNS 서버에서 AAAA 레코드(IPv6 서비스 검색)를 지원합니다 ([#21396](https://github.com/docker/docker/pull/21396))
- docker 도메인의 IPv6 쿼리를 외부 서버로 전달하지 않도록 수정했습니다 ([#21396](https://github.com/docker/docker/pull/21396))
* DNS 라운드 로빈을 위해 내장 DNS 서버가 여러 A/AAAA 레코드를 제공합니다 ([#21019](https://github.com/docker/docker/pull/21019))
- 데몬이 비정상적으로 다시 시작된 후 엔드포인트 수가 일치하지 않던 문제를 수정했습니다 ([#21261](https://github.com/docker/docker/pull/21261))
- 노출된 포트와 포트 매핑 옵션의 소유권을 엔드포인트에서 샌드박스로 옮겼습니다 ([#21019](https://github.com/docker/docker/pull/21019))
- 호스트가 ipv6.disable=1로 구성된 경우 docker를 다시 불러올 수 없던 버그를 수정했습니다 ([#21019](https://github.com/docker/docker/pull/21019))
- 내장 nil IPAM 드라이버를 추가했습니다 ([#21019](https://github.com/docker/docker/pull/21019))
- iptables.Exists() 로직의 버그를 수정했습니다 [#21019](https://github.com/docker/docker/pull/21019)
- 오버레이 네트워크를 사용할 때 발생하던 Veth 인터페이스 누수를 수정했습니다 ([#21019](https://github.com/docker/docker/pull/21019))
- 종료 중에 네트워크를 삭제한 후 docker를 다시 불러올 수 없던 버그를 수정했습니다 ([#20214](https://github.com/docker/docker/pull/20214))
- firewalld를 다시 불러올 때 iptables 체인이 다시 생성되도록 했습니다 ([#20419](https://github.com/docker/docker/pull/20419))
- 구성을 다시 불러오는 동안 전역 데이터 저장소를 전달할 수 있습니다 ([#20419](https://github.com/docker/docker/pull/20419))
- 익명 컨테이너의 IP와 이름 매핑(DNS PTR 레코드)에 별칭 이름을 사용합니다 ([#21019](https://github.com/docker/docker/pull/21019))
- /etc/hosts 파일에서 항목을 삭제할 때 발생하던 패닉을 수정했습니다 ([#21019](https://github.com/docker/docker/pull/21019))
- 전달되는 DNS 쿼리가 컨테이너 네트워크 네임스페이스에서 나가도록 했습니다 ([#21019](https://github.com/docker/docker/pull/21019))
- 데몬을 다시 불러올 때 브리지 네트워크의 내부 모드 구성이 유지되도록 수정했습니다 ([#21780] (https://github.com/docker/docker/pull/21780))
- 데몬을 다시 불러올 때 IPAM 드라이버 옵션 구성이 유지되도록 수정했습니다 ([#21914] (https://github.com/docker/docker/pull/21914))

### 플러그인

- 플러그인을 열거할 때마다 발생하던 파일 디스크립터 누수를 수정했습니다 ([#20686](https://github.com/docker/docker/pull/20686))
- 대량의 데이터를 처리할 때 Authz 플러그인이 페이로드 본문을 손상시키던 문제를 수정했습니다 ([#20602](https://github.com/docker/docker/pull/20602))

### 런타임

- 잘못된 매개변수로 시작한 컨테이너를 정리할 때 발생할 수 있던 패닉을 수정했습니다 ([#21716](https://github.com/docker/docker/pull/21716))
- 이벤트 타이머가 일찍 중지되는 경쟁 상태를 수정했습니다 ([#21692](https://github.com/docker/docker/pull/21692))
- 맵을 손상시키고 프로세스를 비정상 종료시킬 수 있던 레이어 저장소의 경쟁 상태를 수정했습니다 ([#21677](https://github.com/docker/docker/pull/21677))
- 마운트용 호스트 디렉터리 자동 생성의 사용 중단을 취소했습니다. 이 기능은 Docker 1.9에서 사용 중단으로 표시되었지만 ([#21666](https://github.com/docker/docker/pull/21666))
    하위 호환성을 지나치게 해치는 변경이라고 판단하여 기능을 유지하기로 했습니다.
+ 이제 `userns`가 활성화된 경우 컨테이너가 NET 및 IPC 네임스페이스를 공유할 수 있습니다 ([#21383](https://github.com/docker/docker/pull/21383))
+ 이제 `docker inspect <image-id>`가 rootfs 레이어를 표시합니다 ([#21370](https://github.com/docker/docker/pull/21370))
+ Docker Windows에 최소한의 `top` 구현을 추가했습니다 ([#21354](https://github.com/docker/docker/pull/21354))
* 컨테이너의 상태 때문에 시작할 수 없을 때 Docker가 문제가 있는 실행 파일을 보고합니다 ([#21345](https://github.com/docker/docker/pull/21345))
* 이제 device mapper를 사용하는 Docker는 `udev sync`를 사용할 수 없으면 실행을 거부합니다 ([#21097](https://github.com/docker/docker/pull/21097))
- 구성을 다시 불러올 때 Docker가 구성 파일의 유효성을 검사하지 않던 버그를 수정했습니다 ([#21089](https://github.com/docker/docker/pull/21089))
- 초기 시작이 실패하면 연결(attach)할 때 멈추던 문제를 수정했습니다 ([#21048](https://github.com/docker/docker/pull/21048))
- 데몬 구성 파일의 레지스트리 서비스 옵션이 제대로 반영되지 않던 문제를 수정했습니다 ([#21045](https://github.com/docker/docker/pull/21045))
- exec 작업과 크기 조정 작업 간의 경쟁 상태를 수정했습니다 ([#21022](https://github.com/docker/docker/pull/21022))
- Docker 이벤트를 필터링할 때 나노초가 올바르게 반영되지 않던 문제를 수정했습니다 ([#21013](https://github.com/docker/docker/pull/21013))
- 64바이트 ID를 전달했을 때의 Docker 명령 처리를 수정했습니다 ([#21002](https://github.com/docker/docker/pull/21002))
* 이제 Docker가 네트워크를 성공적으로 삭제하면 `204`(즉 http.StatusNoContent) 코드를 반환합니다 ([#20977](https://github.com/docker/docker/pull/20977))
- 데몬이 종료하려던 프로세스가 이미 스스로 종료된 경우 무기한 기다리던 버그를 수정했습니다 ([#20967](https://github.com/docker/docker/pull/20967)
* devmapper 드라이버에 `dm.min_free_space` 옵션을 추가했습니다. 매핑된 장치의 여유 공간이 전달한 값에 도달하면 새 장치 생성이 금지됩니다. ([#20786](https://github.com/docker/docker/pull/20786))
+ 이제 Docker에서 `--security-opt=no-new-privileges` 플래그로 컨테이너의 프로세스가 새 권한을 얻지 못하게 할 수 있습니다 ([#20727](https://github.com/docker/docker/pull/20727))
- 이제 `--device` 옵션으로 컨테이너를 시작하면 심볼릭 링크를 올바르게 해석합니다 ([#20684](https://github.com/docker/docker/pull/20684))
+ 이제 Docker가 컨테이너를 생성할 때 [`containerd`](https://github.com/docker/containerd)와 [`runc`](https://github.com/opencontainers/runc)를 사용합니다. ([#20662](https://github.com/docker/docker/pull/20662))
- docker 구성을 다시 불러올 때 지정한 구성 파일에 있는 값만 변경하도록 수정했습니다 ([#20604](https://github.com/docker/docker/pull/20604))
+ 이제 `--net=host`일 때 `--hostname` 플래그로 컨테이너 호스트 이름을 설정할 수 있습니다 ([#20177](https://github.com/docker/docker/pull/20177))
+ 이제 `--privileged`와 새로운 `--userns=host` 플래그를 모두 지정하면 `--userns-remap`으로 실행하는 중에도 특권 컨테이너를 실행할 수 있습니다 ([#20111](https://github.com/docker/docker/pull/20111))
- 비정상 종료 후 다시 시작할 때 Docker가 이전 컨테이너를 올바르게 정리하지 않던 문제를 수정했습니다 ([#19679](https://github.com/docker/docker/pull/19679))
* 이제 Docker가 구성 파일에서 인식할 수 없는 구성 키를 발견하면 오류를 내고 종료합니다 ([#19517](https://github.com/docker/docker/pull/19517))
- 컨테이너가 다른 컨테이너 안에서 실행되는 플러그인에 의존할 때 데몬 시작 시의 컨테이너 불러오기를 수정했습니다 ([#19500](https://github.com/docker/docker/pull/19500))
* `docker update`로 컨테이너의 재시작 정책을 변경할 수 있습니다 ([#19116](https://github.com/docker/docker/pull/19116))
* 이제 `docker inspect`가 컨테이너 상태를 사람이 읽을 수 있는 형식(즉 `created`, `restarting`, `running`, `paused`, `exited`, `dead` 중 하나)으로 담은 새 `State` 필드도 반환합니다 ([#18966](https://github.com/docker/docker/pull/18966))
+ Docker에서 `pids-limit` 플래그로 컨테이너 안의 활성 pid(즉 프로세스) 수를 제한할 수 있습니다. 참고: 이 기능을 사용하려면 커널 구성에 `CGROUP_PIDS=y`가 있어야 합니다. ([#18697](https://github.com/docker/docker/pull/18697))
- 이제 `docker load`에 불러오기 출력을 숨기는 `--quiet` 옵션이 있습니다 ([#20078](https://github.com/docker/docker/pull/20078))
- IPv6 피어의 이웃 검색 버그를 수정했습니다 ([#20842](https://github.com/docker/docker/pull/20842))
- 잘못된 옵션으로 컨테이너를 시작한 경우 정리 중에 발생하던 패닉을 수정했습니다 ([#21802](https://github.com/docker/docker/pull/21802))
- 터미널이 닫히면 컨테이너를 중지할 수 없던 상황을 수정했습니다 ([#21840](https://github.com/docker/docker/pull/21840))

### 보안

* `pcp_pmcd_t` selinux 유형의 객체에 `/var/lib/docker(/.*)?` 관리 접근 권한을 부여했습니다 ([#21370](https://github.com/docker/docker/pull/21370))
* 기본 seccomp 프로필의 허용된 호출 목록에 `restart_syscall`, `copy_file_range`, `mlock2`를 추가했습니다 ([#21117](https://github.com/docker/docker/pull/21117), [#21262](https://github.com/docker/docker/pull/21262))
* 기본 seccomp 프로필의 허용된 시스템 호출 및 아키텍처 목록에 `send`, `recv`, `x32`를 추가했습니다 ([#19432](https://github.com/docker/docker/pull/19432))
* 이제 Docker Content Trust가 서버에 스냅샷 서명을 수행하도록 요청합니다 ([#21046](https://github.com/docker/docker/pull/21046))
* Content Trust 서명에 YubiKey를 사용하는 지원이 더 이상 실험적 기능이 아닙니다 ([#21591](https://github.com/docker/docker/pull/21591))

### 볼륨

* 이제 `docker volume ls` 출력이 볼륨 이름순으로 정렬됩니다 ([#20389](https://github.com/docker/docker/pull/20389))
* 이제 로컬 볼륨에서 unix `mount` 도구와 비슷한 옵션을 사용할 수 있습니다 ([#20262](https://github.com/docker/docker/pull/20262))
- 한 글자로 된 디렉터리 이름을 볼륨의 소스로 사용할 수 없던 문제를 수정했습니다 ([#21106](https://github.com/docker/docker/pull/21106))
+ 이제 `docker run -v`에서 새 플래그 `nocopy`를 사용할 수 있습니다. 이 플래그는 컨테이너 경로의 내용을 볼륨으로 복사하지 않도록(복사가 기본 동작) 런타임에 지시합니다 ([#21223](https://github.com/docker/docker/pull/21223))

## 1.10.3 (2016-03-10)

### 런타임

- Docker 클라이언트가 "Unrecognized input header" 오류로 종료되던 문제를 수정했습니다 [#20706](https://github.com/docker/docker/pull/20706)
- `AttachStdin`과 `Detach`를 모두 사용하여 Exec를 시작하면 Docker가 종료되던 문제를 수정했습니다 [#20647](https://github.com/docker/docker/pull/20647)

### 배포

- 같은 레이어를 공유하는 여러 이미지를 같은 저장소에 병렬로 푸시할 때 발생하던 비정상 종료를 수정했습니다 [#20831](https://github.com/docker/docker/pull/20831)
- 잘못 구성된 토큰 서비스를 사용하는 레지스트리에 이미지를 푸시할 때 발생하던 패닉을 수정했습니다 [#21030](https://github.com/docker/docker/pull/21030)

### 플러그인 시스템

- SELinux가 활성화된 경우 볼륨 플러그인이 시작되지 않던 문제를 수정했습니다 [#20834](https://github.com/docker/docker/pull/20834)
- 볼륨 플러그인이 Get 요청에 null 응답을 반환해도 Docker가 종료되지 않도록 했습니다 [#20682](https://github.com/docker/docker/pull/20682)
- 플러그인에 오류가 있을 때 플러그인 시스템이 파일 디스크립터를 누수하던 문제를 수정했습니다 [#20680](https://github.com/docker/docker/pull/20680)

### 보안

- docker build 중에 linux32 에뮬레이션이 실패하던 문제를 수정했습니다 [#20672](https://github.com/docker/docker/pull/20672)
    기본 seccomp 프로필이 `personality` 시스템 호출을 차단한 것이 원인이었습니다.
- 컨테이너에서 Oracle XE 10g가 시작되지 않던 문제를 수정했습니다 [#20981](https://github.com/docker/docker/pull/20981)
    기본 seccomp 프로필이 `ipc` 시스템 호출을 차단한 것이 원인이었습니다.
- Linux From Scratch에서 사용자 네임스페이스가 작동하지 않던 문제를 수정했습니다 [#20685](https://github.com/docker/docker/pull/20685)
- userns가 활성화되고 `subuid` 또는 `subgid` 파일에 주석이 있으면 데몬이 시작되지 않던 문제를 수정했습니다 [#20725](https://github.com/docker/docker/pull/20725)

## 1.10.2 (2016-02-22)

### 런타임

- systemd 구성을 다시 불러올 때 systemd가 컨테이너의 cgroup을 삭제하지 않도록 했습니다 [#20518](https://github.com/docker/docker/pull/20518)
- `/dev/mqueue`를 마운트할 때 `--read-only`를 무시하여 SELinux 문제를 수정했습니다 [#20333](https://github.com/docker/docker/pull/20333)
- userns를 사용할 때 `docker cp` 중에 사용되는 chown 권한을 수정했습니다 [#20446](https://github.com/docker/docker/pull/20446)
- 모든 불리언의 기본값이 `true`가 되던 구성 불러오기 문제를 수정했습니다 [#20471](https://github.com/docker/docker/pull/20471)
- `docker logs -f`에서 가끔 발생하던 패닉을 수정했습니다 [#20522](https://github.com/docker/docker/pull/20522)

### 배포

- 삭제에 실패하면 레이어 참조를 유지하여 심각하게 일관성이 깨진 상태를 방지합니다 [#20513](https://github.com/docker/docker/pull/20513)
- 마이그레이션을 취소할 때의 특수한 경우를 정상적으로 처리합니다 [#20372](https://github.com/docker/docker/pull/20372)
- 압축된 데이터에 대한 docker import를 수정했습니다 [#20367](https://github.com/docker/docker/pull/20367)
- 마이그레이션 중에 tar-split 파일이 손상되어 이후 docker push와 docker save가 실패하던 문제를 수정했습니다 [#20458](https://github.com/docker/docker/pull/20458)

### 네트워킹

- 내장 DNS에 쓰레기 데이터가 전송되면 데몬이 비정상 종료되던 문제를 수정했습니다 [#20510](https://github.com/docker/docker/pull/20510)

### 볼륨

- 이름이 같은 볼륨 참조가 여러 개일 때의 문제를 수정했습니다 [#20381](https://github.com/docker/docker/pull/20381)

### 보안

- 잠재적인 캐시 손상과 위임 충돌 문제를 수정했습니다 [#20523](https://github.com/docker/docker/pull/20523)

## 1.10.1 (2016-02-11)

### 런타임

* 마이그레이션이 심각하게 실패해도 데몬을 중지하지 않습니다 [#20156](https://github.com/docker/docker/pull/20156)
- 콘텐츠 주소 지정 이미지로의 마이그레이션과 관련된 여러 문제를 수정했습니다 [#20058](https://github.com/docker/docker/pull/20058)
- 사용자 네임스페이스를 사용할 때의 ZFS 권한 버그를 수정했습니다 [#20045](https://github.com/docker/docker/pull/20045)
- 호스트의 /dev/mqueue를 모든 컨테이너에 노출하지 않고 컨테이너별로 유지합니다 [#19876](https://github.com/docker/docker/pull/19876) [#20133](https://github.com/docker/docker/pull/20133)
- `docker ps --filter before=...`가 `-a` 플래그 없이는 중지된 컨테이너를 표시하지 않도록 수정했습니다 [#20135](https://github.com/docker/docker/pull/20135)

### 보안

- 권한 부여 플러그인을 사용할 때 docker events가 제대로 작동하지 않던 문제를 수정했습니다 [#20002](https://github.com/docker/docker/pull/20002)

### 배포

* 검증을 추가하고 잘못된 데이터가 레지스트리에 업로드되지 않도록 했습니다 [#20164](https://github.com/docker/docker/pull/20164)
- 이미지 참조의 호스트 이름에 대문자를 사용할 수 없던 회귀를 수정했습니다 [#20175](https://github.com/docker/docker/pull/20175)

### 네트워킹

- firewalld가 있을 때 사용자 정의 네트워크의 내장 DNS를 수정했습니다 [#20060](https://github.com/docker/docker/pull/20060)
- 종료 중에 네트워크를 제거하면 Docker가 작동하지 않게 되던 문제를 수정했습니다 [#20181](https://github.com/docker/docker/issues/20181) [#20235](https://github.com/docker/docker/issues/20235)
- 이제 내장 DNS가 압축된 결과를 반환할 수 있습니다 [#20181](https://github.com/docker/docker/issues/20181)
- `userland-proxy=false`일 때의 포트 매핑 문제를 수정했습니다 [#20181](https://github.com/docker/docker/issues/20181)

### 로깅

- tcp+tls 프로토콜이 거부되던 버그를 수정했습니다 [#20109](https://github.com/docker/docker/pull/20109)

### 볼륨

- 이전 볼륨 드라이버가 볼륨 옵션을 받지 못하던 문제를 수정했습니다 [#19983](https://github.com/docker/docker/pull/19983)

### 기타

- Docker systemd 서비스에서 TasksMax를 제거했습니다 [#20167](https://github.com/docker/docker/pull/20167)

## 1.10.0 (2016-02-04)

!!! important "Important"

    Docker 1.10은 이미지와 레이어에 새로운 콘텐츠 주소 지정 스토리지를 사용합니다.

`docker`를 처음 실행할 때 마이그레이션이 수행되며, 존재하는 이미지 수에 따라 상당한 시간이 걸릴 수 있습니다. 자세한 내용은 위키의 다음 페이지를 참고하세요. <https://github.com/docker/docker/wiki/Engine-v1.10.0-content-addressability-migration>
또한 가동 중단 시간을 줄일 수 있도록 업데이트 전에 마이그레이션을 수행하는 멋진 마이그레이션 유틸리티도 출시했습니다.
Engine 1.10 마이그레이터는 Docker Hub에서 찾을 수 있습니다. <https://hub.docker.com/r/docker/v1.10-migrator/>

### 런타임

+ 실행 중인 컨테이너의 리소스 제약을 업데이트하는 새 `docker update` 명령을 추가했습니다 [#15078](https://github.com/docker/docker/pull/15078)
+ 컨테이너에 tmpfs 마운트를 생성하는 `--tmpfs` 플래그를 `docker run`에 추가했습니다 [#13587](https://github.com/docker/docker/pull/13587)
+ `docker images` 명령에 `--format` 플래그를 추가했습니다 [#17692](https://github.com/docker/docker/pull/17692)
+ 데몬 구성을 파일에 설정하고 `SIGHUP` 신호로 핫 리로드할 수 있습니다 [#18587](https://github.com/docker/docker/pull/18587)
+ 더 많은 메타데이터와 이벤트 유형을 포함하도록 docker events를 업데이트했습니다 [#18888](https://github.com/docker/docker/pull/18888)
    이 변경은 API에서는 하위 호환되지만 CLI에서는 호환되지 않습니다.
+ `docker run`에 `--blkio-weight-device` 플래그를 추가했습니다 [#13959](https://github.com/docker/docker/pull/13959)
+ `docker run`에 `--device-read-bps`와 `--device-write-bps` 플래그를 추가했습니다 [#14466](https://github.com/docker/docker/pull/14466)
+ `docker run`에 `--device-read-iops`와 `--device-write-iops` 플래그를 추가했습니다 [#15879](https://github.com/docker/docker/pull/15879)
+ `docker run`에 `--oom-score-adj` 플래그를 추가했습니다 [#16277](https://github.com/docker/docker/pull/16277)
+ 컨테이너에서 분리하는 기본 키 시퀀스를 재정의하는 `--detach-keys` 플래그를 `attach`, `run`, `start`, `exec` 명령에 추가했습니다 [#15666](https://github.com/docker/docker/pull/15666)
+ `/dev/shm`의 크기를 설정하는 `--shm-size` 플래그를 `run`, `create`, `build`에 추가했습니다 [#16168](https://github.com/docker/docker/pull/16168)
+ `docker info`에 실행 중, 중지됨, 일시 중지된 컨테이너 수를 표시합니다 [#19249](https://github.com/docker/docker/pull/19249)
+ `docker info`에 `OSType`과 `Architecture`를 표시합니다 [#17478](https://github.com/docker/docker/pull/17478)
+ 모든 컨테이너의 cgroup 부모를 설정하는 `--cgroup-parent` 플래그를 `daemon`에 추가했습니다 [#19062](https://github.com/docker/docker/pull/19062)
+ 심볼릭 링크를 따라가는 `-L` 플래그를 docker cp에 추가했습니다 [#16613](https://github.com/docker/docker/pull/16613)
+ `docker ps`에 새 `status=dead` 필터를 추가했습니다 [#17908](https://github.com/docker/docker/pull/17908)
* 런타임 오류와 애플리케이션 오류를 구분하도록 `docker run` 종료 코드를 변경했습니다 [#14012](https://github.com/docker/docker/pull/14012)
* 나노초와 시간대를 지원하도록 `docker events --since`와 `--until`을 개선했습니다 [#17495](https://github.com/docker/docker/pull/17495)
* 실행 중인 컨테이너와 중지된 컨테이너를 모두 포함하는 `--all`/`-a` 플래그를 `stats`에 추가했습니다 [#16742](https://github.com/docker/docker/pull/16742)
* 기본 cgroup-driver를 `cgroupfs`로 변경했습니다 [#17704](https://github.com/docker/docker/pull/17704)
* `build -t`로 이미지에 태그를 지정할 때 "tag" 이벤트를 발생시킵니다 [#17115](https://github.com/docker/docker/pull/17115)
* 데몬을 시작할 때 연결된 컨테이너의 시작 순서를 최대한 지킵니다 [#18208](https://github.com/docker/docker/pull/18208)
* `build`에서 여러 태그를 추가하는 기능을 추가했습니다 [#15780](https://github.com/docker/docker/pull/15780)
* 모든 URL에 대한 `OPTIONS` 요청을 허용하여 CORS 문제를 수정했습니다 [#19569](https://github.com/docker/docker/pull/19569)
- `docker build`의 `--quiet` 플래그가 실제로 출력을 숨기도록 수정했습니다 [#17428](https://github.com/docker/docker/pull/17428)
- 이제 `docker images --filter dangling=false`가 댕글링이 아닌 모든 이미지를 표시하도록 수정했습니다 [#19326](https://github.com/docker/docker/pull/19326)
- 다시 시작할 때 자동 재시작이 꺼지던 경쟁 상태를 수정했습니다 [#17629](https://github.com/docker/docker/pull/17629)
- GPFS 파일 시스템을 인식합니다 [#19216](https://github.com/docker/docker/pull/19216)
- 컨테이너를 시작할 수 없게 하던 원인을 알기 어려운 버그를 수정했습니다 [#19751](https://github.com/docker/docker/pull/19751)
- 컨테이너를 다시 시작하는 동안 `exec`를 금지합니다 [#19722](https://github.com/docker/docker/pull/19722)
- devicemapper: 이제 `--storage-opt dm.basesize`를 늘리면 데몬을 다시 시작할 때 기본 장치 크기가 늘어납니다 [#19123](https://github.com/docker/docker/pull/19123)

### 보안

+ 사용자 네임스페이스를 지원하는 `--userns-remap` 플래그를 `daemon`에 추가했습니다(이전에는 실험적 기능) [#19187](https://github.com/docker/docker/pull/19187)
+ `--security-opt`에서 사용자 지정 seccomp 프로필 지원을 추가했습니다 [#17989](https://github.com/docker/docker/pull/17989)
+ 기본 seccomp 프로필을 추가했습니다 [#18780](https://github.com/docker/docker/pull/18780)
+ ACL을 사용자 지정하는 `--authorization-plugin` 플래그를 `daemon`에 추가했습니다 [#15365](https://github.com/docker/docker/pull/15365)
+ 이제 Docker Content Trust가 사용자 위임 읽기 및 쓰기를 지원합니다 [#18887](https://github.com/docker/docker/pull/18887)
    이 기능은 선택적으로 사용하는 옵트인 기능이며, 활성화하려면 Notary 명령줄 유틸리티를 명시적으로 사용해야 합니다.
    특정 저장소에서 위임 지원을 활성화하면, 콘텐츠 신뢰가 활성화된 경우 Docker 1.9와 1.8에서 해당 저장소를 풀할 수 없게 됩니다.
* BTRFS 스토리지 드라이버를 사용할 때 컨테이너에서 SELinux를 실행할 수 있습니다 [#16452](https://github.com/docker/docker/pull/16452)

### 배포

* 이미지와 레이어에 콘텐츠 주소 지정 스토리지를 사용합니다 [#17924](https://github.com/docker/docker/pull/17924)
    docker를 처음 실행할 때 마이그레이션이 수행됩니다. 존재하는 이미지와 컨테이너 수에 따라 상당한 시간이 걸릴 수 있습니다.
    이미지는 더 이상 부모 체인에 의존하지 않고 레이어 참조 목록을 포함합니다.
    이제 `docker load`/`docker save` tarball에 콘텐츠 주소 지정 이미지 구성도 포함됩니다.
    자세한 내용은 다음을 참고하세요. <https://github.com/docker/docker/wiki/Engine-v1.10.0-content-addressability-migration>
* 새로운 [매니페스트 형식("schema2")](https://github.com/docker/distribution/blob/master/docs/spec/manifest-v2-2.md) 지원을 추가했습니다 [#18785](https://github.com/docker/docker/pull/18785)
* 푸시와 풀을 크게 개선했습니다. 성능 향상, 실패한 다운로드 재시도, 클라이언트 연결이 끊어지면 취소 [#18353](https://github.com/docker/docker/pull/18353), [#18418](https://github.com/docker/docker/pull/18418), [#19109](https://github.com/docker/docker/pull/19109), [#18353](https://github.com/docker/docker/pull/18353)
* v1 프로토콜로의 대체를 제한했습니다 [#18590](https://github.com/docker/docker/pull/18590)
- docker가 이미지를 풀하는 존재하지 않는 프로세스를 기다리며 무기한 멈출 수 있던 문제를 수정했습니다 [#19743](https://github.com/docker/docker/pull/19743)

### 네트워킹

+ `/etc/hosts` 대신 DNS 기반 검색을 사용합니다 [#19198](https://github.com/docker/docker/pull/19198)
+ `run`의 `--net-alias`와 `network connect`의 `--alias`로 네트워크 범위 별칭을 지원합니다 [#19242](https://github.com/docker/docker/pull/19242)
+ 네트워크에서 컨테이너의 사용자 지정 IP 주소를 지원하는 `--ip`와 `--ip6`를 `run`과 `network connect`에 추가했습니다 [#19001](https://github.com/docker/docker/pull/19001)
+ 사용자 지정 IPAM 옵션을 전달하는 `--ipam-opt`를 `network create`에 추가했습니다 [#17316](https://github.com/docker/docker/pull/17316)
+ 네트워크 안팎의 외부 접근을 제한하는 `--internal` 플래그를 `network create`에 추가했습니다 [#19276](https://github.com/docker/docker/pull/19276)
+ `--cluster-store-opt`에 `kv.path` 옵션을 추가했습니다 [#19167](https://github.com/docker/docker/pull/19167)
+ 검색 TTL과 하트비트 타이머를 구성하는 `discovery.heartbeat`와 `discovery.ttl` 옵션을 `--cluster-store-opt`에 추가했습니다 [#18204](https://github.com/docker/docker/pull/18204)
+ `network inspect`에 `--format` 플래그를 추가했습니다 [#17481](https://github.com/docker/docker/pull/17481)
+ 컨테이너 로컬 별칭을 제공하는 `--link`를 `network connect`에 추가했습니다 [#19229](https://github.com/docker/docker/pull/19229)
+ 원격 IPAM 플러그인과의 capability 교환을 지원합니다 [#18775](https://github.com/docker/docker/pull/18775)
+ 컨테이너를 네트워크에서 강제로 연결 해제하는 `--force`를 `network disconnect`에 추가했습니다 [#19317](https://github.com/docker/docker/pull/19317)
* 엔진이 지원하는 모든 커널(3.10 이상)에서 내장 오버레이 드라이버를 사용한 다중 호스트 네트워킹을 지원합니다 [#18775](https://github.com/docker/docker/pull/18775)
* 이제 사용자 정의 네트워크의 컨테이너에 대해 `docker run`에서 `--link`를 지원합니다 [#19229](https://github.com/docker/docker/pull/19229)
* 여러 네트워크를 제거할 수 있도록 `docker network rm`을 개선했습니다 [#17489](https://github.com/docker/docker/pull/17489)
* `network inspect`에 컨테이너 이름을 포함합니다 [#17615](https://github.com/docker/docker/pull/17615)
* `network inspect`에 사용자 정의 네트워크의 자동 생성된 서브넷을 포함합니다 [#17316](https://github.com/docker/docker/pull/17316)
* 미리 정의된 네트워크를 숨기는 `--filter` 플래그를 `network ls`에 추가했습니다 [#17782](https://github.com/docker/docker/pull/17782)
* 중지된 컨테이너의 네트워크 연결/연결 해제 지원을 추가했습니다 [#18906](https://github.com/docker/docker/pull/18906)
* 컨테이너 inspect에 네트워크 ID를 추가했습니다 [#19323](https://github.com/docker/docker/pull/19323)
- 기본 경로가 두 개 이상이면 Docker가 시작되지 않던 MTU 문제를 수정했습니다 [#18108](https://github.com/docker/docker/pull/18108)
- 컨테이너의 IP 주소가 중복되던 문제를 수정했습니다 [#18106](https://github.com/docker/docker/pull/18106)
- 가끔 docker가 브리지 네트워크를 생성하지 못하던 문제를 수정했습니다 [#19338](https://github.com/docker/docker/pull/19338)
- `--net=host`를 사용할 때 127.0.0.1 네임 서버를 대체하지 않습니다 [#19573](https://github.com/docker/docker/pull/19573)

### 로깅

+ Splunk용 새 로깅 드라이버를 추가했습니다 [#16488](https://github.com/docker/docker/pull/16488)
+ TCP+TLS를 통한 syslog 지원을 추가했습니다 [#18998](https://github.com/docker/docker/pull/18998)
* 나노초와 시간을 지원하도록 `docker logs --since`와 `--until`을 개선했습니다 [#17495](https://github.com/docker/docker/pull/17495)
* 리전을 자동으로 감지하도록 AWS 로그를 개선했습니다 [#16640](https://github.com/docker/docker/pull/16640)

### 볼륨

+ 볼륨의 마운트 전파 모드를 설정하는 기능을 추가했습니다 [#17034](https://github.com/docker/docker/pull/17034)
* 볼륨 플러그인 API에 `ls`와 `inspect` 엔드포인트를 추가했습니다 [#16534](https://github.com/docker/docker/pull/16534)
    기존 플러그인이 사용자의 기대를 충족하려면 이 새로운 API를 사용해야 합니다
    이를 위해 새 MIME 유형 `application/vnd.docker.plugins.v1.2+json`을 사용하세요 [#19549](https://github.com/docker/docker/pull/19549)
- 이름 있는 볼륨에 데이터가 복사되지 않던 문제를 수정했습니다 [#19175](https://github.com/docker/docker/pull/19175)
- 볼륨 드라이버를 컨테이너화할 수 없던 문제를 수정했습니다 [#19500](https://github.com/docker/docker/pull/19500)
- 이제 `docker volumes ls --dangling=false`가 댕글링이 아닌 모든 볼륨을 표시하도록 수정했습니다 [#19671](https://github.com/docker/docker/pull/19671)
- 컨테이너를 제거할 때 이름 있는 볼륨을 제거하지 않습니다 [#19568](https://github.com/docker/docker/pull/19568)
- 외부 볼륨 드라이버가 익명 볼륨을 호스팅할 수 있습니다 [#19190](https://github.com/docker/docker/pull/19190)

### 빌더

+ 여러 단계의 디렉터리를 와일드카드로 지정하는 `**`를 `.dockerignore`에서 지원합니다 [#17090](https://github.com/docker/docker/pull/17090)
- Dockerfile의 UTF-8 문자 처리를 수정했습니다 [#17055](https://github.com/docker/docker/pull/17055)
- STDIN에서 읽을 때의 권한 문제를 수정했습니다 [#19283](https://github.com/docker/docker/pull/19283)

### 클라이언트

+ `DOCKER_API_VERSION` 환경 변수로 사용할 API 버전을 재정의하는 기능을 추가했습니다 [#15964](https://github.com/docker/docker/pull/15964)
- Windows 클라이언트에서 Docker Hub에 로그인할 수 없던 버그를 수정했습니다 [#19891](https://github.com/docker/docker/pull/19891)

### 기타

* systemd: systemd 서비스 파일에 LimitNPROC와 함께 TasksMax를 설정합니다 [#19391](https://github.com/docker/docker/pull/19391)

### 사용 중단

* LXC 지원을 제거했습니다. LXC 드라이버는 Docker 1.8에서 사용 중단되었으며 이제 제거되었습니다 [#17700](https://github.com/docker/docker/pull/17700)
* 더 이상 사용하지 않는 `--exec-driver` 데몬 플래그를 제거했습니다 [#17700](https://github.com/docker/docker/pull/17700)
* 오래전에 사용 중단된 단일 대시 긴 CLI 플래그를 제거했습니다(예: `-rm`. 대신 `--rm` 사용) [#17724](https://github.com/docker/docker/pull/17724)
* API로 컨테이너를 시작할 때의 HostConfig를 사용 중단했습니다 [#17799](https://github.com/docker/docker/pull/17799)
* 새로 지원이 종료된 Linux 배포판인 Fedora 21과 Ubuntu 15.04(Vivid)의 docker 패키지를 사용 중단했습니다 [#18794](https://github.com/docker/docker/pull/18794), [#18809](https://github.com/docker/docker/pull/18809)
* docker tag의 `-f` 플래그를 사용 중단했습니다 [#18350](https://github.com/docker/docker/pull/18350)

## 1.9.1 (2015-11-21)

### 런타임

- 이미지를 복원할 수 없어도 데몬 부팅을 막지 않습니다 (#17695)
- 데몬을 종료하거나 초기화할 때 IPC 마운트를 강제로 마운트 해제합니다 (#17539)
- IPC 마운트 해제 오류를 경고로 변경했습니다 (#17554)
- `docker stats` 성능 회귀를 수정했습니다 (#17638)
- `--log-driver=none`일 때 `docker logs`에서 표시되던 이해하기 어려운 오류 메시지를 명확하게 했습니다 (#17767)
- 드물게 발생하던 패닉을 수정했습니다 (#17639, #17634, #17703)
- 점으로 시작하는 파일의 opq whiteout 문제를 수정했습니다 (#17819)
- devicemapper: 성능을 위해 ext4 대신 xfs를 기본값으로 사용하려고 시도합니다 (#17903, #17918)
- devicemapper: docker info에 표시되는 fs를 수정했습니다 (#17974)
- selinux: 사용자가 `z` 옵션으로 요청한 경우에만 레이블을 다시 지정합니다 (#17450, #17834)
- 이름을 정규화할 때 네트워크 호출을 하지 않습니다 (#18014)

### 클라이언트

- Windows의 `docker login`을 수정했습니다 (#17738)
- 데몬에 연결되지 않았을 때의 `docker inspect` 출력 버그를 수정했습니다 (#17715)
- `docker inspect -f {{.HostConfig.Dns}} somecontainer`를 수정했습니다 (#17680)

### 빌더

- ADD/COPY의 심볼릭 링크 동작 회귀를 수정했습니다 (#17710)

### 네트워킹

- `--net`의 인수로 네트워크 ID를 전달할 수 있습니다 (#17558)
- `host` 네트워크에서 호스트 연결을 수정하고 호스트 연결 해제를 막았습니다 (#17476)
- 게이트웨이 IP가 ip-range에 속하고 ip-range가 네트워크의 첫 번째 블록이
    아닐 때의 `--fixed-cidr` 문제를 수정했습니다 (#17853)
- 기본 `bridge` 네트워크에서 `MAC` 주소를 바탕으로 한 결정적 `IPv6` 생성을 복원했습니다 (#17890)
- docker run에서 생성된 엔드포인트에만 포트 매핑을 허용합니다 (#17858)
- 오래된 sbox가 남아 있을 때의 엔드포인트 삭제 문제를 수정했습니다 (#18102)

### 배포

- 디스크의 v1Compatibility 파일이 일치하지 않을 때 v2 푸시의 부모 체인을 바로잡습니다 (#18047)

## 1.9.0 (2015-11-03)

### 런타임

+ 이제 `docker stats`가 블록 IO 지표를 반환합니다 (#15005)
+ 이제 `docker stats`가 인터페이스별 네트워크 통계를 자세히 표시합니다 (#15786)
+ 조상 이미지를 기준으로 컨테이너를 필터링하는 `ancestor=<image>` 필터를
    `docker ps --filter` 플래그에 추가했습니다 (#14570)
+ 레이블을 기준으로 컨테이너를 필터링하는 `label=<somelabel>` 필터를
    `docker ps --filter`에 추가했습니다 (#16530)
+ `docker run`에 `--kernel-memory` 플래그를 추가했습니다 (#14006)
+ 선택적 메시지를 지정할 수 있는 `--message` 플래그를
    `docker import`에 추가했습니다 (#15711)
+ `docker exec`에 `--privileged` 플래그를 추가했습니다 (#14113)
+ 컨테이너 프로세스의 중지 신호를 바꿀 수 있는 `--stop-signal` 플래그를
    `docker run`에 추가했습니다 (#15307)
+ 새 `unless-stopped` 재시작 정책을 추가했습니다 (#15348)
+ 이제 이미지를 inspect하면 태그를 반환합니다 (#13185)
+ `docker inspect`에 컨테이너 크기 정보를 추가했습니다 (#15796)
+ `/images/{name:.*}/json`에 `RepoTags`와 `RepoDigests` 필드를 추가했습니다 (#17275)
- API에서 사용 중단된 `/container/ps` 엔드포인트를 제거했습니다 (#15972)
- `/exec/<name>/start`에서 올바른 HTTP 코드를 보내고 문서화했습니다 (#16250)
- IPC 네임스페이스를 공유하는 컨테이너 간에 shm과 mqueue를 공유합니다 (#15862)
- 이제 `--oom-kill-disable`이 설정된 경우 이벤트 스트림에 OOM 상태를 표시합니다 (#16235)
- 특수 네트워크 파일(/etc/hosts 등)을 `ro` 옵션으로 바인드 마운트하면
    읽기 전용이 되도록 했습니다 (#14965)
- `rmi` 성능을 개선했습니다 (#16890)
- 링크를 제외하고 기본 브리지 네트워크의 /etc/hosts를 업데이트하지 않습니다 (#17325)
- 중복된 컨테이너 이름의 충돌을 수정했습니다 (#17389)
- `docker inspect`에서 템플릿이 잘못 실행되던 문제를 수정했습니다 (#17284)
- docker run에서 `--cpu-shares`의 짧은 플래그 `-c`를 사용 중단했습니다 (#16271)

### 클라이언트

+ `docker import`로 로컬 파일을 가져올 수 있습니다 (#11907)

### 빌더

+ 컨테이너 프로세스에 다른 중지 신호를 설정할 수 있는
    `STOPSIGNAL` Dockerfile 명령을 추가했습니다 (#15307)
+ 빌드 시점 환경 변수를 추가할 수 있는 `ARG` Dockerfile 명령과
    `docker build`의 `--build-arg` 플래그를 추가했습니다 (#15182)
- 캐시 미스 성능을 개선했습니다 (#16890)

### 스토리지

- devicemapper: 지연 삭제 기능을 구현했습니다 (#16381)

### 네트워킹

+ `docker network`가 실험적 단계를 벗어나 표준 릴리스에 포함되었습니다 (#16645)
+ 새로운 최상위 개념인 네트워크와 관련 하위 명령 및 API를 추가했습니다 (#16645)
    경고: 이 API는 실험적 API와 다릅니다
+ 격리되고 마이크로 세그먼트화된 여러 네트워크를 지원합니다 (#16645)
+ VXLAN 기반 오버레이 드라이버를 사용하는 다중 호스트 네트워킹을 내장했습니다 (#14071)
+ 타사 네트워크 플러그인을 지원합니다 (#13424)
+ 컨테이너를 여러 네트워크에 동적으로 연결할 수 있습니다 (#16645)
+ 플러그형 IPAM 드라이버로 사용자 정의 IP 주소 관리를 지원합니다 (#16910)
+ 내장 노드 검색을 위한 데몬 플래그 `--cluster-store`와 `--cluster-advertise`를 추가했습니다 (#16229)
+ TLS 설정을 위한 `--cluster-store-opt`를 추가했습니다 (#16644)
+ 데몬에 `--dns-opt`를 추가했습니다 (#16031)
- API v1.21에서 다음 컨테이너 `NetworkSettings` 필드를 사용 중단했습니다. `EndpointID`, `Gateway`,
    `GlobalIPv6Address`, `GlobalIPv6PrefixLen`, `IPAddress`, `IPPrefixLen`, `IPv6Gateway`, `MacAddress`.
    이 필드는 이제 `bridge` 네트워크에만 해당합니다. 네트워크별 컨테이너 네트워킹 설정을 확인하려면
    `NetworkSettings.Networks`를 사용하세요.

### 볼륨

+ 새로운 최상위 `volume` 하위 명령과 API를 추가했습니다 (#14242)
- API 볼륨 드라이버 설정을 호스트별 구성으로 옮겼습니다 (#15798)
- 볼륨 이름이 고유하지 않으면 오류 메시지를 출력합니다 (#16009)
- Dockerfile에서 생성된 볼륨이 항상 로컬 볼륨 드라이버를 사용하도록 했습니다
    (#15507)
- 바인드 마운트에서 누락된 호스트 경로를 자동으로 생성하는 기능을 사용 중단했습니다 (#16349)

### 로깅

+ Amazon CloudWatch용 `awslogs` 로깅 드라이버를 추가했습니다 (#15495)
+ 드라이버에 전달되는 컨테이너/이미지 정보를 사용자 지정할 수 있는
    범용 `tag` 로그 옵션을 추가했습니다 (#15384)
- journald 드라이버의 `docker logs` 엔드포인트를 구현했습니다 (#13707)
- 드라이버별 로그 태그를 사용 중단했습니다 (#15384)

### 배포

+ 이제 `docker search`에서 이름의 일부만으로 검색할 수 있습니다 (#16509)
- 푸시 최적화: 파일에 버퍼링하지 않습니다 (#15493)
- 이제 다른 클라이언트가 이미 풀하고 있던 이미지의 진행 상황을
    데몬이 표시합니다 (#15489)
- 현재 수행 중인 작업에 필요한 권한만 요청합니다 (#)
+ 신뢰 키(및 해당 환경 변수)의 이름을 `offline`에서 `root`로,
    `tagging`에서 `repository`로 변경했습니다 (#16894)
- 신뢰 키 환경 변수
    `DOCKER_CONTENT_TRUST_OFFLINE_PASSPHRASE`와
    `DOCKER_CONTENT_TRUST_TAGGING_PASSPHRASE`를 사용 중단했습니다 (#16894)

### 보안

+ rpm 패키지에 SELinux 프로필을 추가했습니다 (#15832)
- deb 패키지에서 제공하는 AppArmor 프로필의 여러 문제를 수정했습니다
    (#14609)
- /proc에 쓰지 못하게 하는 AppArmor 정책을 추가했습니다 (#15571)

## 1.8.3 (2015-10-12)

### 배포

- 레이어 ID가 로컬 그래프 오염으로 이어지는 문제를 수정했습니다(CVE-2014-8178)
- 매니페스트 유효성 검사 및 구문 분석 로직 오류로 다이제스트 풀 유효성 검사를 우회할 수 있던 문제를 수정했습니다(CVE-2014-8179)
+ 데몬이 v1 레지스트리를 사용하지 못하게 하는 `--disable-legacy-registry`를 추가했습니다

## 1.8.2 (2015-09-10)

### 배포

- GNU LongLink 및 LongName 항목을 처리할 때의 드문 예외 상황을 수정했습니다.
- docker pull에서의 ^C 동작을 수정했습니다.
- 클라이언트 연결이 끊어질 때의 docker pull 문제를 수정했습니다.
- 로거가 올바르게 구성되지 않으면 데몬에 패닉이 발생하던 문제를 수정했습니다.
- 레지스트리 V2에서 이미지를 풀할 때의 고루틴 누수를 수정했습니다.

### 런타임

- docker 컨테이너 안에서 실행되는 docker 데몬의 cgroup 마운트 버그를 수정했습니다.
- 로그 구성을 올바르게 초기화합니다.

### 클라이언트:

- 기본 형식이 있을 때 `docker ps`의 `-q` 플래그를 올바르게 처리합니다.

### 네트워킹

- netlink의 여러 특수한 경우를 수정했습니다.

### Contrib

- bash 자동 완성의 여러 문제를 수정했습니다.

## 1.8.1 (2015-08-12)

### 배포

* 여러 태그를 푸시하면 잘못된 이미지가 만들어지던 버그를 수정했습니다

## 1.8.0 (2015-08-11)

### 배포

+ 신뢰할 수 있는 풀, 푸시, 빌드를 추가했습니다(기본적으로 비활성화)
* 레지스트리 간에 tar 레이어가 결정적이 되도록 했습니다
* 실행 중인 컨테이너의 이미지를 삭제하지 못하게 했습니다
* 불러올 태그 이름이 유효한 다이제스트인지 확인합니다
* 한 글자로 된 저장소 이름을 허용합니다
* 잘못된 태그 이름에 대해 더 정확한 오류 설명을 추가했습니다
* 빌드 캐시가 mtime을 무시하도록 했습니다

### CLI

+ 구성 파일 디렉터리를 지정하는 DOCKER_CONFIG/--config 지원을 추가했습니다
+ docker inspect 명령에 --type 플래그를 추가했습니다
+ `docker ps`에 `--format`을 사용한 형식 지정 옵션을 추가했습니다
+ `docker -d`를 새 하위 명령 `docker daemon`으로 대체했습니다
* Zsh 자동 완성을 업데이트하고 개선했습니다
* bash 자동 완성에 누락된 일부 이벤트를 추가했습니다
* `docker -H`에서 기본 경로가 있는 데몬 URL을 지원합니다
* docker ps의 status= 필터 유효성을 검사합니다
* 컨테이너가 --net=host를 사용 중이면 docker ps에 표시합니다
* 그래프 드라이버와 관련된 이미지 메타데이터를 내보내도록 docker inspect를 확장했습니다
* --default-gateway{,-v6} 데몬 옵션을 복원했습니다
* docker ps에 누락된 게시되지 않은 포트를 추가했습니다
* `docker events`의 --since/--until에 기간 문자열을 사용할 수 있습니다
* `docker inspect`에서 더 많은 마운트 정보를 표시합니다

### 런타임

+ 새 Fluentd 로깅 드라이버를 추가했습니다
+ `docker import`로 로컬 파일을 불러올 수 있습니다
+ UDP를 통한 GELF 로깅 드라이버를 추가했습니다
+ `docker cp`로 호스트에서 컨테이너로 파일을 복사할 수 있습니다
+ 볼륨 드라이버를 실험적 기능에서 master로 승격했습니다
+ json-file 로그 드라이버에 롤오버 옵션을, 그리고 --log-driver-opts 플래그를 추가했습니다
+ 메모리 스와피니스 조정 옵션을 추가했습니다
* 특권 모드일 때 cgroup 읽기 전용 플래그를 제거합니다
* 읽기 전용 컨테이너에서 /proc, /sys, /dev를 읽기 전용으로 만듭니다
* 기본적으로 cgroup 바인드 마운트를 추가합니다
* Overlay: `docker inspect`에서 컨테이너와 이미지의 메타데이터를 내보냅니다
* Devicemapper: 외부 장치 활성화를 추가했습니다
* Devicemapper: 시작할 때 기본 장치의 uuid를 비교합니다
* 레지스트리 암호화 스위트 목록에서 RC4를 제거했습니다
* syslog-facility 옵션을 추가했습니다
* LXC execdriver가 최신 LXC 버전과 호환되도록 했습니다
* LXC execriver를 사용 중단으로 표시했습니다(runc로 마이그레이션하면서 제거 예정)

### 플러그인

* 플러그인 소켓과 사양의 위치를 분리했습니다
* 플러그인에 TLS로 연결할 수 있습니다

### 버그 수정

- /containers/json API 출력에 누락된 'Names' 필드를 추가했습니다
- 풀하는 동안에도 댕글링 이미지에 `docker rmi`를 안전하게 실행할 수 있도록 했습니다
- Devicemapper: 기본 basesize를 100G로 변경했습니다
- sync.Mutex와 gcc에서 발생하던 Go 스케줄러 문제를 수정했습니다
- AuthConfig가 비어 있으면 Search API 엔드포인트에 패닉이 발생하던 문제를 수정했습니다
- 이미지의 정식 이름을 올바르게 설정합니다
- lxc 드라이버를 사용할 때만 dockerinit을 확인합니다
- nproc의 ulimit 사용을 수정했습니다
- -i,--interactive를 지정하면 항상 STDIN을 연결합니다
- 컨테이너 상태 저장에 실패하면 오류 메시지를 표시합니다
- --bridge=none을 네트워크 비활성화로 취급하던 잘못된 가정을 수정했습니다
- 호스트 구성에서 잘못된 포트 지정을 확인합니다
- --net=host 모드에서 엔드포인트가 네트워크를 떠나지 못하던 문제를 수정했습니다
- 컨테이너가 실행 중이 아닐 때 stats API에서 발생하던 고루틴 누수를 수정했습니다
- apparmor 파일을 읽기 전에 파일이 있는지 확인합니다
- DOCKER_TLS_VERIFY가 무시되던 문제를 수정했습니다
- 시작할 때 umask를 기본값으로 설정합니다
- 실행 중이 아닌 컨테이너를 일시 중지하거나 재개할 때의 메시지를 바로잡았습니다
- 컨테이너를 생성할 때 허용되지 않는 CpuShares를 조정합니다
- ZFS: selinux 컨텍스트를 올바르게 적용합니다
- IP opt가 nil이면 <nil> 대신 빈 문자열을 표시합니다
- 컨테이너가 실행 중이 아니면 `docker kill`이 오류를 반환합니다
- COPY/ADD의 따옴표/json 형식을 수정했습니다
- 출력이 없는 logs -f의 고루틴 누수를 수정했습니다
- 잘못된 hostport에서 발생하던 nat 패키지의 패닉을 제거했습니다
- Fedora 22의 컨테이너 연결을 수정했습니다
- 할당된 범위 밖의 기본 게이트웨이를 사용할 때 발생하던 오류를 수정했습니다
- 템플릿을 사용하는 inspect 명령에서 시간을 RFC3339Nano 형식으로 표시합니다
- 레지스트리 클라이언트가 2xx 및 3xx http 상태 응답을 성공으로 처리하도록 했습니다
- 특정 레이어 다운로드가 특정 순서로 실패하면 데몬이 비정상 종료되던 경쟁 상태를 수정했습니다.
- docker ps 형식이 유효하지 않을 때의 오류를 수정했습니다.
- 불필요한 ip forward 확인을 제거했습니다.
- 저장소 미러에 이미지를 푸시하려고 할 때의 문제를 수정했습니다.
- 초기화 문제가 있을 때 네트워크 진입점을 정리하면서 발생하던 오류를 수정했습니다.

## 1.7.1 (2015-07-14)

### 런타임

- `docker exec`로 exec 프로세스를 생성하는 기본 사용자를 수정했습니다
- `--bridge=none`이 네트워크 브리지를 구성하지 않도록 했습니다
- 네트워킹 통계를 올바르게 게시합니다
- 정적 바이너리의 암시적 devicemapper 선택을 수정했습니다
- 간헐적으로 멈추던 소켓 연결을 수정했습니다
- CentOS/RHEL 6.6의 브리지 인터페이스 생성을 수정했습니다
- resolv.conf에 추가되는 로컬 DNS 조회를 수정했습니다
- 볼륨을 마운트하는 복사 명령을 수정했습니다
- --volumes-from으로 마운트한 볼륨의 읽기/쓰기 권한을 수정했습니다

### 원격 API

- Command와 Entrypoint의 언마샬링을 수정했습니다
- 지원하는 최소 클라이언트 버전의 제한을 설정했습니다
- 포트 지정의 유효성을 검사합니다
- 연결/재연결에 실패하면 적절한 오류를 반환합니다

### 배포

- 비공개 이미지 풀을 수정했습니다
- 레지스트리 V2와 V1 간의 대체를 수정했습니다

## 1.7.0 (2015-06-16)

### 런타임

+ 실험적 기능: 프로세스 외부 볼륨 플러그인을 지원합니다
* 데몬의 `--userland-proxy=false` 플래그를 사용하여 사용자 영역 프록시를 비활성화하고 헤어핀 NAT를 사용할 수 있습니다
* `exec` 명령에서 새 프로세스의 소유자를 지정하는 `-u|--user` 플래그를 지원합니다
+ `--default-gateway`와 `--default-gateway-v6` 플래그로 컨테이너의 기본 게이트웨이를 데몬 전체에 지정할 수 있습니다
+ `docker run`에서 `--cpu-quota`로 CPU CFS(Completely Fair Scheduler) 할당량을 설정할 수 있습니다
+ `docker run`에서 `--blkio-weight`로 컨테이너 블록 IO를 제어할 수 있습니다
+ ZFS를 지원합니다
+ `docker logs` 명령에서 `--since` 인수를 지원합니다
+ `docker run --uts=host`로 UTS 네임스페이스를 호스트와 공유할 수 있습니다

### 품질

* libnetwork 작업의 일환으로 네트워킹 스택을 완전히 다시 작성했습니다
* 엔진 내부를 리팩터링했습니다
* 플러그인 작업을 지원하기 위해 볼륨 코드를 완전히 다시 작성했습니다
+ 데몬에 SIGUSR1을 보내면 종료하지 않고 모든 고루틴 스택을 덤프합니다

### 빌드

+ 환경 변수의 ${variable:-value}와 ${variable:+value} 구문을 지원합니다
+ 리소스 관리 플래그 `--cgroup-parent`, `--cpu-period`, `--cpu-quota`, `--cpuset-cpus`, `--cpuset-mems`를 지원합니다
+ 브랜치와 디렉터리를 사용하는 git 컨텍스트 변경 사항
* .dockerignore 파일에서 제외 규칙을 지원합니다

### 배포

+ 공식 레지스트리의 v2 미러링을 클라이언트에서 지원합니다

### 버그 수정

* 이제 Firewalld를 지원하며 사용할 수 있으면 자동으로 사용합니다
* --device를 재귀적으로 마운트합니다

## 1.6.2 (2015-05-13)

### 런타임

- /sys에 마운트하는 것을 금지한 변경을 되돌렸습니다

## 1.6.1 (2015-05-07)

### 보안

- /proc 경로의 읽기/쓰기를 수정했습니다(CVE-2015-3630)
- VOLUME /proc과 VOLUME /를 금지합니다(CVE-2015-3631)
- 파일 디스크립터 1을 여는 문제를 수정했습니다(CVE-2015-3627)
- 컨테이너를 다시 생성할 때 로컬 권한 상승을 허용하던 심볼릭 링크 순회를 수정했습니다(CVE-2015-3629)
- /sys 마운트를 금지합니다

### 런타임

- 마운트를 허용하지 않도록 AppArmor 정책을 업데이트했습니다

## 1.6.0 (2015-04-07)

### 빌더

+ 이미지 ID에서 이미지를 빌드할 수 있습니다
+ 리소스 제약을 적용하여 컨테이너를 빌드할 수 있습니다. 예: `docker build --cpu-shares=100 --memory=1024m...`
+ 이미지를 커밋하면서 지정한 Dockerfile 명령을 적용하는 `commit --change`를 추가했습니다
+ 이미지를 가져오면서 지정한 Dockerfile 명령을 적용하는 `import --change`를 추가했습니다
+ CTRL-C로 취소하면 빌드가 더 이상 백그라운드에서 계속되지 않습니다

### 클라이언트

+ Windows를 지원합니다

### 런타임

+ 컨테이너 및 이미지 레이블을 추가했습니다
+ 컨테이너 cgroup을 배치할 부모 cgroup을 지정하는 `--cgroup-parent`를 추가했습니다
+ 로깅 드라이버 `json-file`, `syslog`, `none`을 추가했습니다
+ ID로 이미지를 풀할 수 있습니다
+ 컨테이너의 ulimit을 설정하는 `--ulimit`을 추가했습니다
+ 생성된 모든 컨테이너에 적용되는 데몬의 `--default-ulimit` 옵션을 추가했습니다(run의 `--ulimit`으로 덮어씀)

## 1.5.0 (2015-02-10)

### 빌더

+ `-f` 플래그로 해당 `docker build`에 사용할 Dockerfile을 지정할 수 있습니다
* Dockerfile과 .dockerignore 파일 자체를 .dockerignore 파일에서 제외할 수 있으므로, 이 파일들을 수정해도 ADD 또는 COPY 명령의 캐시가 무효화되지 않습니다
* ADD와 COPY 명령에서 상대 경로를 사용할 수 있습니다
* 이제 Dockerfile의 `FROM scratch` 명령을 기본 이미지 없음을 나타내는 지정자로 해석합니다
* 많은 수의 포트를 노출할 때의 성능을 개선했습니다

### Hack

+ Windows에서 클라이언트 측 전용 통합 테스트를 할 수 있습니다
* 테스트 모음에 Docker 데몬에 대한 docker-py 통합 테스트를 포함했습니다

### 패키징

+ 새 버전의 레지스트리 HTTP API를 지원합니다
* 대부분의 레이어가 이미 존재하는 이미지의 `docker push` 속도를 높였습니다
- 프록시를 통해 비공개 레지스트리에 연결하는 문제를 수정했습니다

### 원격 API

+ 새 엔드포인트가 실시간 컨테이너 리소스 지표를 스트리밍하며 `docker stats` 명령으로 접근할 수 있습니다
+ 새 `rename` 엔드포인트와 관련 `docker rename` 명령으로 컨테이너 이름을 변경할 수 있습니다
* 컨테이너 `inspect` 엔드포인트가 해당 컨테이너에서 실행 중인 `exec` 명령의 ID를 표시합니다
* 컨테이너 `inspect` 엔드포인트가 Docker가 컨테이너를 자동으로 다시 시작한 횟수를 표시합니다
* `events` 엔드포인트에서 새로운 유형의 이벤트를 스트리밍할 수 있습니다. ‘OOM’(메모리 부족으로 컨테이너 종료), ‘exec_create’, ‘exec_start'
- 숫자 문자를 담은 문자열 필드를 반환할 때 양쪽 큰따옴표가 잘못 생략되던 문제를 수정했습니다

### 런타임

+ Docker 데몬이 IPv6를 완전히 지원합니다
+ `docker run` 명령에서 호스트 PID 네임스페이스를 사용하는 `--pid=host` 플래그를 사용할 수 있습니다. 예를 들어 컨테이너화된 디버깅 도구로 호스트 프로세스를 디버깅할 수 있습니다
+ `docker run` 명령에서 컨테이너의 루트 파일 시스템을 읽기 전용으로 마운트하는 `--read-only` 플래그를 사용할 수 있습니다. 볼륨과 함께 사용하면 컨테이너의 프로세스가 영구 저장되는 위치에만 쓰도록 강제할 수 있습니다
+ `docker run`에서 `--memory-swap` 플래그로 컨테이너의 총 메모리 사용량을 제한할 수 있습니다
* devicemapper 스토리지 드라이버의 안정성을 크게 개선했습니다
* 호스트 시스템과의 통합 개선: 컨테이너를 다시 시작하면 호스트의 `/etc/resolv.conf` 파일 변경 사항이 반영됩니다
* 호스트 시스템과의 통합 개선: 컨테이너별 iptable 규칙을 DOCKER 체인으로 옮겼습니다
- 메모리 부족으로 종료된 컨테이너가 잘못된 종료 코드를 반환하던 문제를 수정했습니다

### 기타

* 클라이언트가 Docker 데몬에 연결할 때 HTTP_PROXY, HTTPS_PROXY, NO_PROXY 환경 변수를 올바르게 반영합니다

## 1.4.1 (2014-12-15)

### 런타임

- create 후에 volumes-from과 바인드 마운트가 적용되지 않던 문제를 수정했습니다

## 1.4.0 (2014-12-11)

### 1.3.0 이후의 주요 기능

+ 새로운 `-label` 데몬 플래그로 데몬에 key=value 레이블을 설정할 수 있습니다
    (`docker info`에 표시됨)
+ Dockerfile에서 다음 형식의 `ENV` 지원을 추가했습니다.
    `ENV name=value name2=value2...`
+ 새 Overlayfs 스토리지 드라이버를 추가했습니다
+ 이제 `docker info`가 `ID`와 `Name` 필드를 반환합니다
+ 이벤트 이름, 컨테이너 또는 이미지로 이벤트를 필터링합니다
+ 이제 `docker cp`에서 컨테이너 볼륨으로부터의 복사를 지원합니다
- 기존 이미지의 태그를 재정의할 때 `--force`를 따르도록 `docker tag`를
    수정했습니다.

## 1.3.3 (2014-12-11)

### 보안

- 절대 심볼릭 링크를 처리할 때의 경로 순회 취약점을 수정했습니다(CVE-2014-9356)
- 권한 상승을 방지하도록 xz 이미지 아카이브의 압축 해제를 수정했습니다(CVE-2014-9357)
- 이미지 ID의 유효성을 검사합니다(CVE-2014-9358)

### 런타임

- 이미지 아카이브를 느리게 읽을 때의 문제를 수정했습니다

### 클라이언트

- stdin 리디렉션과 관련된 회귀를 수정했습니다
- 대상이 현재 디렉터리일 때의 `docker cp` 회귀를 수정했습니다

## 1.3.2 (2014-11-20)

### 보안

- tar 탈출 취약점을 수정했습니다
* 이제 압축 해제가 chroot로 샌드박스 처리됩니다
- 보안 옵션을 더 이상 이미지에 커밋하지 않습니다

### 런타임

- `docker ps -f exited=1`의 교착 상태를 수정했습니다
- `--volumes-from`이 시작에 실패한 컨테이너를 참조할 때의 버그를 수정했습니다

### 레지스트리

+ 이제 `--insecure-registry`에서 10.1.0.0/16과 같은 CIDR 표기법을 사용할 수 있습니다
* IP가 127.0.0.0/8 범위에 속하는 비공개 레지스트리에는 `--insecure-registry` 플래그가 필요하지 않습니다
- 미러링이 활성화되면 실험적 레지스트리 v2 API를 건너뜁니다

## 1.3.1 (2014-10-28)

### 보안

* 클라이언트, 데몬, 레지스트리에서 TLS 1.0 미만의 SSL 프로토콜로 대체되지 않도록 했습니다
+ `--insecure-registry`를 지정하지 않으면 인증서를 검증하고 HTTP로 대체하지 않는 보안 HTTPS 연결을 레지스트리에 사용합니다

### 런타임

- 볼륨이 공유되지 않던 문제를 수정했습니다

### 클라이언트

- `--iptables=false`가 `--ip-masq=false`를 자동으로 설정하지 않던 문제를 수정했습니다
- TTY가 아닌 stdout에 대한 docker run 출력을 수정했습니다

### 빌더

- 환경 변수의 `$` 이스케이프를 수정했습니다
- 소문자 `onbuild` Dockerfile 명령의 문제를 수정했습니다
- 환경 변수 확장을 `ENV`, `ADD`, `COPY`, `WORKDIR`, `EXPOSE`, `VOLUME`, `USER`로 제한했습니다

## 1.3.0 (2014-10-14)

### 1.2.0 이후의 주요 기능

+ Docker `exec`로 기존 컨테이너 안에서 추가 프로세스를 실행할 수 있습니다
+ Docker `create`로 프로세스를 실행하지 않고 CLI에서 컨테이너를 생성할 수 있습니다
+ 사용자가 컨테이너 레이블과 apparmor 프로필을 사용자 지정할 수 있는 `--security-opts` 옵션을 추가했습니다
+ Docker `ps` 필터를 추가했습니다
- COPY/ADD에서 와일드카드를 지원합니다
+ 프로덕션 URL을 get.docker.io에서 get.docker.com으로 옮겼습니다
+ 유효한 CIDR 안에서 브리지의 IP 주소를 할당합니다
+ PR 및 CI 테스트에 drone.io를 사용합니다
+ 공식 레지스트리 미러를 설정할 수 있습니다
+ docker `save`로 여러 이미지를 저장할 수 있습니다

## 1.2.0 (2014-08-20)

### 런타임

+ 런타임에 /etc/hosts, /etc/resolv.conf, /etc/hostname을 편집할 수 있도록 했습니다
+ 정책을 사용하여 컨테이너를 자동으로 다시 시작합니다
+ 큰 임시 파일에 /var/lib/docker/tmp를 사용합니다
+ 원하는 linux capability를 조정하는 `--cap-add`와 `--cap-drop`을 추가했습니다
+ 컨테이너에서 장치를 사용하는 `--device`를 추가했습니다

### 클라이언트

+ 비공개 레지스트리에서 `docker search`를 사용할 수 있습니다
+ `docker ps --filter`에 `exited` 필터를 추가했습니다
* 이제 `docker rm -f`가 중지(stop) 대신 강제 종료(kill)합니다
+ `--dns` 플래그에서 IPv6 주소를 지원합니다

### 프록시

+ 프록시 인스턴스를 별도의 프로세스로 실행합니다
* UDP 프록시의 사소한 버그를 수정했습니다

## 1.1.2 (2014-07-23)

### 런타임

+ 기존 컨테이너의 포트 할당을 수정했습니다
+ 데몬을 다시 시작할 때의 컨테이너 다시 시작을 수정했습니다

### 패키징

+ Debian의 /etc/init.d/docker 문제를 수정했습니다

## 1.1.1 (2014-07-09)

### 빌더

* ADD의 문제를 수정했습니다

## 1.1.0 (2014-07-03)

### 1.0.1 이후의 주요 기능

+ `.dockerignore` 지원을 추가했습니다
+ `docker commit` 중에 컨테이너를 일시 중지합니다
+ `docker logs`에 `--tail`을 추가했습니다

### 빌더

+ `docker build`의 컨텍스트로 tar 파일을 사용할 수 있습니다
* `Dockerfiles`의 공백과 여러 줄 관련 문제를 수정했습니다

### 런타임

* 전반적인 성능을 개선했습니다
* `docker run -v`의 소스로 `/`를 사용할 수 있습니다
* 포트 할당을 수정했습니다
* `docker save`의 버그를 수정했습니다
* `docker inspect`에 링크 정보를 추가했습니다

### 클라이언트

* `docker commit`의 명령줄 구문 분석을 개선했습니다

### 원격 API

* `start`와 `stop` 엔드포인트의 상태 코드를 개선했습니다

## 1.0.1 (2014-06-19)

### 1.0.0 이후의 주요 기능

* LXC 드라이버의 보안을 강화했습니다

### 빌더

* 손자 이미지에 전달되던 `ONBUILD` 명령을 수정했습니다

### 런타임

* 이벤트 구독을 수정했습니다
* 호스트 네트워킹에서의 /etc/hostname 파일을 수정했습니다
* `-h`와 `--net=none`을 함께 사용할 수 있습니다
* `--privileged`에서의 핫플러그 장치 문제를 수정했습니다

### 클라이언트

* 이벤트의 아티팩트를 수정했습니다
* 빈 플래그에서 발생하던 패닉을 수정했습니다
* Mac OS X의 `docker cp`를 수정했습니다

### 기타

* Mac OS X에서의 컴파일을 수정했습니다
* 여러 경쟁 상태를 수정했습니다

## 1.0.0 (2014-06-09)

### 0.12.0 이후의 주요 기능

* 프로덕션을 지원합니다

## 0.12.0 (2014-06-05)

### 0.11.0 이후의 주요 기능

* 안정성, 성능, 사용성에 관한 40개 이상의 다양한 개선
* 컨텍스트의 로컬 파일을 컨테이너로 복사하는 새 `COPY` Dockerfile 명령. 파일이 tar 파일이어도 압축을 풀지 않습니다
* `ADD`에서 호스트의 파일 권한을 상속합니다
* cgroup freezer를 사용하여 컨테이너를 일시 정지하고 재개할 수 있는 새 `pause` 및 `unpause` 명령
* `images` 명령에 이미지 목록을 필터링하는 `-f`/`--filter` 옵션이 있습니다
* 실패한 빌드를 정리하는 `--force-rm`을 추가했습니다
* 원격 API의 JSON 키를 CamelCase로 표준화했습니다
* docker run에서 풀할 때 태그를 지정하지 않으면 이제 `latest` 태그로 간주합니다
* Linux 기능(capability)과 장치 노드의 보안을 강화했습니다

## 0.11.1 (2014-05-07)

### 레지스트리

- 비공개 레지스트리에 대한 푸시와 풀을 수정했습니다

## 0.11.0 (2014-05-07)

### 0.10.0 이후의 주목할 만한 기능

* 마운트 및 프로세스 레이블에 대한 SELinux 지원
* 연결된 컨테이너에 호스트 이름으로 접근할 수 있습니다
* net `--net` 플래그를 사용하면 호스트 네트워킹과 같은 고급 네트워크 구성이 가능하여 컨테이너가 호스트의 네트워크 인터페이스를 사용할 수 있습니다
* Docker 데몬의 상태를 확인할 수 있도록 원격 API에 ping 엔드포인트를 추가했습니다
* 이제 로그를 반환할 때 선택적으로 타임스탬프를 포함할 수 있습니다
* Docker가 이제 SHA-512를 지원하는 레지스트리와 함께 작동합니다
* 레지스트리 미러를 사용할 수 있도록 여러 레지스트리 엔드포인트를 지원합니다

## 0.10.0 (2014-04-08)

### 빌더

- 여러 메시지가 한 줄에 출력되는 문제를 수정했습니다. 빌드 중에 출력이 깨지던 문제가 해결됩니다.
- ADD 빌드 명령에서 컨테이너의 루트 안에 있는 심볼릭 링크를 따라갑니다.
- EXPOSE 캐싱을 수정했습니다.

### 문서

- `docker ps`의 새 옵션을 문서에 추가했습니다.
- `docker restart`의 옵션을 문서에 추가했습니다.
- --iptables와 --ip-forward에 관한 데몬 문서와 도움말 메시지를 업데이트했습니다.
- apt-cacher-ng 문서 예제를 업데이트했습니다.
- 문서에서 --mtu의 중복된 설명을 제거했습니다.
- `docker images`의 누락된 -t와 -v를 문서에 추가했습니다.
- CLI 문서에 수정 사항을 추가했습니다.
- libcontainer 문서를 업데이트했습니다.
- 문서의 이미지에서 AUFS와 LXC에 대한 언급을 제거하도록 업데이트했습니다.
- 문서의 nodejs_web_app이 새 epel RPM 주소를 사용하도록 업데이트했습니다.
- 컨테이너 보안에 관한 외부 링크를 수정했습니다.
- 원격 API 문서를 업데이트했습니다.
- history 문서에 이미지 크기를 추가했습니다.
- redis 예제에서 모든 인터페이스에 바인딩한다는 점을 명시했습니다.
- 1.10 원격 API의 DisableNetwork 플래그를 문서화했습니다.
- `--lxc-conf`가 lxc 전용임을 문서화했습니다.
- chef 사용법 문서를 추가했습니다.
- `docker load`에 여러 개가 있는 이미지의 예제를 추가했습니다.
- `docker run -a`가 하는 일을 문서에서 설명했습니다.

### Contrib

- sysvinit에 DOCKER_LOGFILE 변수를 추가하고, 로그 파일을 열 때 덮어쓰지 않고 이어 쓰도록 했습니다.
- init 스크립트의 cgroup 마운트 우회 방법을 cgroupfs-mount와 더 비슷하게 고쳐 제대로 작동하도록 수정했습니다.
- 더 이상 필요하지 않으므로 upstart 호스트 통합 예제에서 inotifywait 임시방편을 제거했습니다.
- contrib에 check-config 스크립트를 추가했습니다.
- fish 셸 자동 완성을 수정했습니다.

### Hack

* "make test"의 "go test" 출력을 훨씬 읽고 훑어보기 쉽게 정리했습니다.
* hack/make/test에서 "단위 테스트 대상이 전혀 아닌 Go 소스 코드" 디렉터리를 더 많이 제외했습니다.
+ 빌드할 때 md5와 sha256 해시를 생성하고 hack/release.sh로 업로드합니다.
- 기여받은 자동 완성을 Ubuntu PPA에 포함했습니다.
+ CLI 통합 테스트를 추가했습니다.
* hack 스크립트를 더 단순하게 만들도록 조정했습니다.

### 원격 API

+ API에 TLS 인증 지원을 추가했습니다.
* git clone을 데몬에서 클라이언트로 옮겼습니다.
- docker cp의 content-type 감지를 수정했습니다.
* API를 2개의 go 패키지로 나누었습니다.

### 런타임

* Docker 서버를 거치지 않는 헤어핀 NAT를 지원합니다.
- devicemapper: 존재하지 않는 장치를 제거할 때 즉시 성공합니다.
- devicemapper: devicemapper 장치 처리를 개선했습니다(장치별 잠금 추가, 대기 시간 증가, 대기 중 잠금 해제).
- devicemapper: waitClose의 타임아웃을 10초로 늘렸습니다.
- devicemapper: 씬 풀을 깔끔하게 종료하도록 보장합니다.
- devicemapper: activateDeviceIfNeeded, deactivateDevice, setInitialized, deleteDevice에 hash가 아니라 info를 전달합니다.
- devicemapper: AB-BA 교착 상태를 방지합니다.
- devicemapper: 종료를 더 낫고 빠르게 개선했습니다.
- mflag의 알파벳순 정렬을 개선했습니다.
- cookiejar를 사용하므로 수동 http 쿠키 관리를 제거했습니다.
- Darwin에서 BSD raw 모드를 사용합니다. nano, tmux 등의 문제가 해결됩니다.
- 클라이언트에 FreeBSD 지원을 추가했습니다.
- auth 패키지를 registry에 병합했습니다.
- `docker pull`의 -t에 사용 중단 경고를 추가했습니다.
- 오류 발생 시의 고루틴 누수를 제거했습니다.
- 새 lxc1.0 형식을 따르도록 parseLxcInfo를 업데이트했습니다.
- darwin에서 attach 종료를 수정했습니다.
- 사용 중단 메시지를 개선했습니다.
- `docker pull`에서 레이어 메타데이터 가져오기를 최대 5번까지 재시도합니다.
- execin에서 마운트 네임스페이스만 분리합니다.
- 커밋할 때 기존 구성을 병합합니다.
- 데몬 시작 타임아웃을 비활성화했습니다.
- 이슈 #4681 수정: 네트워킹이 비활성화된 경우 루프백 인터페이스를 추가합니다.
- 이슈 #4681에 대한 실패하는 테스트 케이스를 추가했습니다.
- 자식 프로세스에 SIGKILL 대신 SIGTERM을 보냅니다.
- 디버그 모드가 아닐 때도 `docker info`에 드라이버와 커널 버전을 표시합니다.
- libcontainer에서 항상 /dev/ptmx를 심볼릭 링크로 만듭니다. 콘솔 관련 문제가 해결됩니다.
- /etc/apparmor.d가 없어서 발생하던 문제를 수정했습니다.
- 컨테이너 생성에 실패했을 때 빈 cidFile을 남기지 않습니다.
- cgroup이 아직 마운트되지 않았으면 자동으로 마운트합니다.
- 검색 테스트에 모의 객체를 사용합니다.
- 모든 곳에서 이중 대시를 사용하도록 업데이트했습니다.
- .dockerenv 구문 분석을 lxc 드라이버로 옮겼습니다.
- 컨테이너의 모든 바인드 마운트를 네임스페이스 안으로 옮겼습니다.
- 컨테이너에 별도의 바인드 마운트를 사용하지 않습니다.
- libcontainer에서 항상 /dev/ptmx를 심볼릭 링크로 만듭니다.
- 다른 드라이버에서 pid로 종료하지 않습니다.
- libcontainer에 초기 로깅을 추가했습니다.
* `docker ps`에서 포트순으로 정렬합니다.
- 네트워킹 드라이버를 runtime 최상위 패키지로 옮겼습니다.
+ `docker rmi`에 --no-prune을 추가했습니다.
+ `docker ps`에 종료 후 경과 시간을 추가했습니다.
- graphdriver: 빌드 태그를 추가했습니다.
- 이전에 할당된 포트가 다시 할당되지 않도록 하고 포트 할당을 개선했습니다.
* `docker ps`에 --since/--before 지원을 추가했습니다.
- 컨테이너 중지를 정리했습니다.
+ 구성 가능한 DNS 검색 도메인 지원을 추가했습니다.
- 상대 경로 WORKDIR 명령 지원을 추가했습니다.
- docker save에 --output 플래그를 추가했습니다.
- 구성 병합에서 DNS 항목의 중복을 제거했습니다.
- cgroup과 네이티브 드라이버 옵션에 cpuset.cpus를 추가했습니다.
- docker-ci를 제거했습니다.
- btrfs를 승격했습니다. btrfs는 더 이상 실험적 기능으로 간주되지 않습니다.
- `docker load`에 --input 플래그를 추가했습니다.
- 기존 브리지가 IP 주소와 일치하지 않으면 오류를 반환합니다.
- 명령이 주석으로 해석되지 않도록 줄 연속을 구문 분석하기 전에 주석을 제거합니다.
- "DOWN" 인터페이스를 무시하도록 TestOnlyLoopbackExistsWhenUsingDisableNetworkOption을 수정했습니다.
- cgroup의 systemd 구현을 추가하고 컨테이너가 systemd 유닛으로 표시되도록 했습니다.
- 저장소를 지정하지 않았을 때의 commit과 import를 수정했습니다.
- 확장 문제를 해결하기 위해 /var/lib/docker를 --private으로 다시 마운트합니다.
- 원격 레지스트리에 ping을 보낼 때 환경의 프록시를 사용합니다.
- 무해한 오류의 오류 수준을 낮췄습니다.
* --volumes-from에 개별 파일을 사용할 수 있습니다.
- StdCopy의 버퍼 확장을 수정했습니다.
- attach나 stdin과 관계없이 오류를 설정합니다. #3364가 해결됩니다.
- 파일에서 환경 변수를 불러오는 --env-file 지원을 추가했습니다.
- /etc/mtab과 /proc/mounts를 심볼릭 링크로 연결합니다.
- 단일 태그를 푸시할 수 있습니다.
- 종료 시 컨테이너를 깔끔하게 종료하고, 컨테이너가 종료될 때까지 무기한 기다립니다. 이제 SIGTERM으로 데몬을 종료할 때 컨테이너 종료가 제대로 작동합니다.
- 이미 실행 중인 컨테이너를 시작할 때 오류를 발생시키지 않습니다.
- 동적 포트 할당 한도를 수정했습니다.
- libcontainer에서 setupDev를 제거했습니다.
- `docker version`에 API 버전을 추가했습니다.
- 신호를 받았을 때 올바른 종료 코드를 반환하고, SIGQUIT이 정리 없이 종료하도록 했습니다.
- --volumes-from 마운트 실패를 수정했습니다.
- 특권이 없는 컨테이너가 장치 노드를 만들 수 있습니다.
- 호스팅 서비스에 대한 외부 의존성 때문에 로그인 테스트를 건너뜁니다.
- `docker images --tree`와 `docker images --viz`를 사용 중단했습니다.
- `docker insert`를 사용 중단했습니다.
- apparmor의 base 추상화를 포함했습니다. Ubuntu 14.04에서 일부 apparmor 관련 문제가 해결됩니다.
- 푸시할 때 HTTP에서 401을 받으면 구체적인 오류 메시지를 표시하도록 추가했습니다.
- 절대 경로 볼륨 검사를 수정했습니다.
- 구성에서 volumes-from을 제거했습니다.
- DNS 옵션을 hostconfig로 옮겼습니다.
- libcontainer의 apparmor 프로필을 업데이트했습니다.
- `docker commit -run`에 사용 중단 알림을 추가했습니다.

## 0.9.1 (2014-03-24)

### 빌더

- 여러 메시지가 한 줄에 출력되는 문제를 수정했습니다. 빌드 중에 출력이 깨지던 문제가 해결됩니다.

### 문서

- 컨테이너 보안에 관한 외부 링크를 수정했습니다.

### Contrib

- init 스크립트의 cgroup 마운트 우회 방법을 cgroupfs-mount와 더 비슷하게 고쳐 제대로 작동하도록 수정했습니다.
- sysvinit에 DOCKER_LOGFILE 변수를 추가하고, 로그 파일을 열 때 덮어쓰지 않고 이어 쓰도록 했습니다.

### Hack

- 빌드할 때 md5와 sha256 해시를 생성하고 hack/release.sh로 업로드합니다.

### 원격 API

- `docker cp`의 content-type 감지를 수정했습니다.

### 런타임

- Darwin에서 BSD raw 모드를 사용합니다. nano, tmux 등의 문제가 해결됩니다.
- execin에서 마운트 네임스페이스만 분리합니다.
- `docker pull`에서 레이어 메타데이터 가져오기를 최대 5번까지 재시도합니다.
- 커밋할 때 기존 구성을 병합합니다.
- 모니터의 패닉을 수정했습니다.
- 데몬 시작 타임아웃을 비활성화했습니다.
- 이슈 #4681 수정: 네트워킹이 비활성화된 경우 루프백 인터페이스를 추가합니다.
- 이슈 #4681에 대한 실패하는 테스트 케이스를 추가했습니다.
- 자식 프로세스에 SIGKILL 대신 SIGTERM을 보냅니다.
- 디버그 모드가 아닐 때도 `docker info`에 드라이버와 커널 버전을 표시합니다.
- libcontainer에서 항상 /dev/ptmx를 심볼릭 링크로 만듭니다. 콘솔 관련 문제가 해결됩니다.
- /etc/apparmor.d가 없어서 발생하던 문제를 수정했습니다.
- 컨테이너 생성에 실패했을 때 빈 cidFile을 남기지 않습니다.
- 사용 중단 메시지를 개선했습니다.
- darwin에서 attach 종료를 수정했습니다.
- devicemapper: devicemapper 장치 처리를 개선했습니다(장치별 잠금 추가, 대기 시간 증가, 대기 중 잠금 해제).
- devicemapper: 존재하지 않는 장치를 제거할 때 즉시 성공합니다.
- devicemapper: waitClose의 타임아웃을 10초로 늘렸습니다.
- 오류 발생 시의 고루틴 누수를 제거했습니다.
- 새 lxc1.0 형식을 따르도록 parseLxcInfo를 업데이트했습니다.

## 0.9.0 (2014-03-10)

### 빌더

- 빌드 중에 불필요한 마운트/마운트 해제를 피합니다. 빌드 중의 마운트/마운트 해제 관련 오류가 해결됩니다.
- docker build --rm에 오류를 추가했습니다. 누락된 오류 처리가 추가됩니다.
- 연쇄 onbuild, `onbuild from`, `onbuild maintainer` 트리거를 금지합니다.
- `--rm`을 `docker build`의 기본값으로 만들었습니다.

### 문서

- Mac용 Docker 클라이언트 바이너리를 https로 다운로드합니다.
- 설치 안내의 제목과 설명을 업데이트했습니다.
* boot2docker 업그레이드 안내를 추가했습니다.
* OS X 설치 문서에 포트 포워딩 예제를 추가했습니다.
- 저장소와 레지스트리의 개념을 구분하려고 했습니다.
- `docker ps`를 더 자세히 설명하도록 문서를 업데이트했습니다.
- sshd 예제가 Dockerfile을 사용하도록 업데이트했습니다.
- Python 예제를 비롯한 일부 예제를 다시 작성했습니다.
- 컨테이너의 수명 주기에 관한 안내를 포함하도록 문서를 업데이트했습니다.
- docs 브랜치를 다루도록 문서에 관한 문서를 업데이트했습니다.
- 예제에서 인증서 검사를 건너뛰지 않고 HTTPS를 사용합니다.
- 커널 페이지를 제거할 때 사라졌던 메모리 및 스왑 계정 관리 절을 되살렸습니다.
- 로컬 네임서버를 실행하고 사용하는 시스템에서 나타나는 DNS 경고와 해결 방법을 설명했습니다.

### Contrib

- mkimage-debootstrap에 Tanglu 지원을 추가했습니다.
- mkimage-debootstrap에 SteamOS 지원을 추가했습니다.

### Hack

- 통합 테스트를 실행할 때 패키지 커버리지를 가져옵니다.
- Vagrantfile을 제거했습니다. boot2docker로 대체됩니다.
- aufs를 사용할 수 없는 시스템에서의 테스트를 수정했습니다.
- 패키징 안내를 업데이트하고 lxc에 대한 의존성을 제거했습니다.

### 원격 API

* API 전용 코드를 api 패키지로 옮겼습니다.
- API의 헤더 콘텐츠 유형을 수정했습니다. 모든 엔드포인트가 올바른 콘텐츠 유형을 사용합니다.
- 레지스트리 인증을 수정하고 CmdPush와 CmdPull에서 ping 호출을 제거했습니다.
- JSON 스트림 함수에 줄바꿈을 추가했습니다.

### 런타임

* CLI에서 레지스트리에 ping을 보내지 않습니다. 레지스트리에 대한 모든 요청은 데몬을 거칩니다.
- lxc 드라이버에서 nil 정보 반환을 검사합니다. 이전 lxc 버전에서 발생하던 패닉이 해결됩니다.
- Devicemapper: 마운트 해제를 정리하고 수정했습니다. 마운트 해제가 간헐적으로 실패하던 두 가지 문제가 해결됩니다.
- Devicemapper: 장치를 제거할 때 디렉터리를 제거합니다. 장치를 제거할 때 디렉터리가 남지 않습니다.
* Devicemapper: skip_block_zeroing을 활성화했습니다. 블록을 0으로 채우지 않아 성능이 향상됩니다.
- Devicemapper: 종료 경고를 수정했습니다. 풀 장치 제거에 관한 종료 경고가 해결됩니다.
- docker cp 스트림이 제대로 닫히도록 보장합니다. `docker cp`로 파일이 복사되지 않던 문제가 해결됩니다.
- `tcp://`의 기본값을 `127.0.0.1:4243`으로 하지 않으며 tcp의 기본 포트를 제거했습니다.
- `docker commit`의 `--run`을 수정했습니다. `docker commit --run`이 다시 작동합니다.
- 사용자 지정 브리지 관련 옵션을 수정했습니다. 사용자 지정 브리지가 다시 작동합니다.
+ PTY를 컨테이너 콘솔로 바인드 마운트합니다. tmux/screen을 실행할 수 있습니다.
+ Linux 커널의 기능만 사용하여 컨테이너를 실행할 수 있도록 순수 Go로 작성된 libcontainer 라이브러리를 추가했습니다.
+ libcontainer를 사용하는 네이티브 실행 드라이버를 추가하고 기본 실행 드라이버로 만들었습니다.
- 아카이브의 확장 속성 처리 지원을 추가했습니다.
* 컨테이너의 MTU를 호스트의 MTU와 같게 설정합니다.
+ `docker push`의 속도를 높이기 위해 레이어에 간단한 sha256 체크섬을 추가했습니다.
* 커널 버전 구문 분석을 개선했습니다.
* 플래그를 묶어 쓸 수 있습니다(`docker run -it`).
- chroot 실행 드라이버를 제거했습니다.
- 0으로 나누기를 수정하여 패닉을 해결했습니다.
- `docker rmi`를 다시 작성했습니다.
- lxc 1.0.0에서의 docker info를 수정했습니다.
- apparmor를 사용하는 fedora tty를 수정했습니다.
* 환경 변수를 항상 덧붙이지 않고 기본값을 구성의 변수로 바꿉니다.
* 고루틴 누수를 수정했습니다.
* Go 1.2.1로 전환했습니다.
- 고유 제약 조건 오류 검사를 수정했습니다.
* Docker의 데이터 디렉터리와 TMPDIR의 심볼릭 링크를 처리합니다.
- 플래그에 사용 중단 경고를 추가했습니다(-flag는 사용 중단되었으며 --flag를 사용해야 합니다)
- 네이티브 실행 드라이버의 apparmor 프로필을 추가했습니다.
* 시스템별 코드를 archive에서 pkg/system으로 옮겼습니다.
- `docker run -i -t`의 중복 신호를 수정했습니다(이슈 #3336).
- lxc에서 올바른 프로세스 pid를 반환합니다.
- unix 소켓이 속할 그룹을 지정하는 -G 옵션을 추가했습니다.
+ 실행 중인 컨테이너를 강제로 제거하는 `-f` 플래그를 `docker rm`에 추가했습니다.
+ Docker 데몬을 다시 시작할 때 고스트 컨테이너를 종료하고 모든 고스트 컨테이너를 다시 시작합니다.
+ 루트가 램디스크에 있을 때 Docker가 작동하도록 `DOCKER_RAMDISK` 환경 변수를 추가했습니다.

## 0.8.1 (2014-02-18)

### 빌더

- 빌드 중에 불필요한 마운트/마운트 해제를 피합니다. devicemapper에서 문제를 일으키던 불필요한 마운트/마운트 해제 작업이 제거됩니다
- tar 파일 ADD의 회귀를 수정했습니다. 로컬 파일 시스템에서 ADD로 추가한 tarball을 Docker가 압축 해제하지 않습니다
- `docker build --rm`에 오류를 추가했습니다. 컨테이너 제거 실패를 감지하고 보고하도록 누락된 오류 검사가 추가됩니다

### 문서

* 이슈 등록 안내를 업데이트했습니다
* Docker의 스토리지 폴더에 심볼릭 링크를 사용하지 않도록 경고합니다
* Firefox 예제를 IceWeasel 예제로 바꾸었습니다
* PostgreSQL 예제를 Dockerfile을 사용하여 다시 작성하고 세부 정보를 더 추가했습니다
* OS X 문서를 개선했습니다

### 원격 API

- 1.7 미만 버전에서 작동하지 않던 images API를 수정했습니다
- JSON을 반환하는 모든 API 엔드포인트에 올바른 인코딩을 사용합니다
- 원격 API 클라이언트를 api/로 옮겼습니다
- 범용 소켓 대기를 사용하여 API 호출을 대기열에 넣습니다

### 런타임

- 브리지의 사용자 지정 설정과 사용자 지정 브리지의 사용을 수정했습니다
- 많은 마운트/마운트 해제 경쟁 조건과 실패를 피하도록 devicemapper 코드를 리팩터링했습니다
- 일부 상황에서 Docker를 비정상 종료시킬 수 있던 패닉 두 개를 제거했습니다
- CLI 클라이언트에서 레지스트리에 ping을 보내지 않습니다
- devicemapper에서 skip_block_zeroing을 활성화했습니다. devicemapper가 항상 전체 블록을 0으로 채우지 않게 됩니다
- `docker commit`의 --run을 수정했습니다. docker commit이 이미지 구성에 `--run`을 저장합니다
- devicemapper 장치를 제거할 때 디렉터리를 제거합니다. 남은 마운트 디렉터리가 정리됩니다
- 특권이 없는 컨테이너에서 NET_ADMIN 기능을 제거했습니다. 특권이 없는 컨테이너는 네트워크 구성을 변경할 수 없습니다
- `docker cp` 스트림이 제대로 닫히도록 보장합니다
- 컨테이너 등록 중에 불필요한 마운트/마운트 해제를 피합니다. devicemapper에서 문제를 일으키던 불필요한 마운트/마운트 해제 작업이 제거됩니다
- 127.0.0.1:4243에 바인딩하는 기본 tcp 바인드 주소로 tcp://를 허용하지 않으며 기본 포트를 제거했습니다
+ PTY를 컨테이너 콘솔로 바인드 마운트합니다. 컨테이너에서 tmux와 screen을 실행할 수 있습니다
- 아카이브 닫기를 정리했습니다. 아카이브 처리가 수정되고 개선됩니다
- 임시 디렉터리가 심볼릭 링크인 시스템에서의 엔진 테스트를 수정했습니다
- save와 load의 테스트 메서드를 추가했습니다
- 컨테이너를 다시 시작할 때 일시적으로 마운트를 해제하지 않습니다. 다시 시작 중에 발생하던 devicemapper의 경쟁 조건이 해결됩니다
- GitHub 저장소에서 빌드할 때 서브모듈을 지원합니다
- 공백을 허용하도록 볼륨 경로를 따옴표로 묶습니다
- 원격 tar ADD 동작을 수정했습니다. Docker가 tarball의 압축을 풀던 회귀가 해결됩니다

## 0.8.0 (2014-02-04)

### 0.7.0 이후의 주목할 만한 기능

* 이미지와 컨테이너를 훨씬 빠르게 제거할 수 있습니다
* docker build로 소스에서 이미지를 빌드하는 속도가 훨씬 빨라졌습니다
* Docker 데몬이 훨씬 빠르게 시작하고 중지합니다
* 파일을 메모리에 버퍼링하지 않고 스트리밍하고, 메모리 누수를 수정하고, 최적이 아닌 여러 메모리 할당을 수정하여 많은 일반적인 작업의 메모리 사용량을 줄였습니다
* 여러 경쟁 조건을 수정하여 매우 높은 동시성 부하에서 Docker가 더 안정적으로 작동합니다. 그 결과 Docker가 더 안정적이고 비정상 종료할 가능성이 낮아지며 많은 일반적인 작업의 메모리 사용량이 줄어듭니다
* 모든 패키징 작업은 이제 Docker 자체에 포함된 Go 언어의 표준 tar 구현을 기반으로 합니다. 그 결과 여러 호스트 배포판에서 패키징의 이식성이 높아지고, 배포판마다 다른 tar의 특이점과 비호환성 때문에 발생하던 여러 문제가 해결됩니다
* 시스템 리소스를 더 적극적으로 해제하므로 Docker가 이제 더 많은 수의 컨테이너와 이미지를 무리 없이 만들고, 제거하고, 수정할 수 있습니다. 예를 들어 이제 스토리지 드라이버 API를 통해 Docker가 드라이버가 만든 마운트의 참조 횟수를 셀 수 있습니다
    Docker의 네트워킹 및 실행 하위 시스템이 계속 변경되고 있으므로 이 영역의 테스트가 리팩터링의 중점이었습니다. 이러한 하위 시스템을 별도의 패키지로 옮기면 해당 패키지의 커버리지와 품질을 테스트하고, 분석하고, 모니터링할 수 있습니다
* 많은 구성 요소를 각각 전용 테스트 모음이 있는 더 작은 하위 패키지로 분리했습니다. 그 결과 코드가 더 잘 테스트되고, 더 읽기 쉽고, 더 변경하기 쉬워졌습니다

* ADD 명령이 이제 캐싱을 지원하므로, 변경되지 않은 동일한 소스 콘텐츠를 불필요하게 반복해서 다시 업로드하지 않습니다
* 새 ONBUILD 명령은 이미지가 다른 빌드의 기반으로 사용될 때, 즉 나중에 실행할 “트리거” 명령을 이미지에 추가합니다
* Docker가 이제 쓰기 시 복사(copy-on-write)에 BTRFS 파일 시스템을 사용하는 실험적 스토리지 드라이버와 함께 제공됩니다
* Docker가 Mac OS X에서 공식적으로 지원됩니다
* Docker 데몬이 systemd 소켓 활성화를 지원합니다

## 0.7.6 (2014-01-14)

### 빌더

* 빌드 컨텍스트 밖의 심볼릭 링크를 따라가지 않습니다

### 런타임

- ro를 지정하면 바인드 마운트를 다시 마운트합니다
* docker 버전을 가져올 때 https를 사용합니다

### 기타

* test.docker.io 지문을 인라인으로 넣었습니다
* 패키징 문서에 ca-certificates를 추가했습니다

## 0.7.5 (2014-01-09)

### 빌더

* 빌드에서 압축을 비활성화했습니다. 공간을 더 사용하지만 업로드가 훨씬 빠릅니다
- 특정 경로의 ADD 캐싱을 수정했습니다
- git 빌드의 아카이브를 압축하지 않습니다

### 문서

- GROUP add 예제의 오류를 수정했습니다
* GPG 지문이 문서에 인라인으로 들어 있도록 했습니다
* DCO를 위한 커밋 서명 설정에 관해 더 구체적인 조언을 제공합니다

### 런타임

- 철자가 잘못된 컨테이너 이름을 수정했습니다
- 네트워킹이 비활성화된 경우 호스트 이름을 추가하지 않습니다
* 캐시에서 날짜 기준으로 가장 최근 이미지를 반환합니다
- docker wait의 모든 오류를 반환합니다
* GET /version 및 /info 응답에 Content-Type 헤더 "application/json"을 추가했습니다

### 기타

* DCO를 버전 1.1로 업데이트했습니다
+ 생성되는 이미지 이름으로 "docker:GIT_BRANCH"를 사용하도록 Makefile을 업데이트했습니다
* 새 1.1 DCO 버전을 검사하도록 Travis를 업데이트했습니다

## 0.7.4 (2014-01-07)

### 빌더

- .으로 시작하는 경로의 ADD 캐싱 문제를 수정했습니다
- 희소 파일 tar 옵션을 되돌려 devicemapper에서의 docker build를 수정했습니다
- 파일 캐싱 문제를 수정하고 잘못된 캐시 적중을 방지합니다
* CMD와 ENTRYPOINT를 언마샬링할 때 동일한 오류 처리를 사용합니다

### 문서

* Amazon 빠른 시작을 단순하고 간결하게 만들었습니다
* 설치 안내에서 접두사가 없는 Fedora 이미지를 사용합니다
* GCE의 Docker를 위한 mtu 플래그 안내를 업데이트했습니다
+ 설치에 Ubuntu Saucy를 추가했습니다
- latest가 아니라 master에 잘못된 버전 경고가 표시되던 문제를 수정했습니다

### 런타임

- 이미지 크기를 계산해야 할 때만 이미지의 rootfs를 가져옵니다
- UDP 포트의 매핑 해제를 올바르게 처리합니다
* docker build에서 메모리를 절약하도록 CopyFileWithTar가 버퍼 대신 파이프를 사용합니다
- 로그인 메시지에 push 대신 pull이 표시되도록 수정했습니다
- "SOURCE" 프롬프트를 제거하고 STDIN을 언급하여 "docker load" 도움말을 수정했습니다
* 빈 -H 옵션의 기본값을 -H를 보내지 않은 경우와 같게 만들었습니다
* cgroup 유틸리티를 자체 서브모듈로 추출했습니다

### 기타

+ DCO와 gofmt 요구 사항을 검증하는 Travis CI 구성을 추가했습니다
+ Developer Certificate of Origin 본문을 추가했습니다
* VBox Guest Additions를 업그레이드했습니다
* 레지스트리 서버에 ping을 보낼 때 standalone 헤더를 검사합니다

## 0.7.3 (2014-01-02)

### 빌더

+ 추가된 콘텐츠의 해시를 기준으로 이미지 캐시를 사용하도록 ADD를 업데이트했습니다
* 빈 Dockerfile에 대한 오류 메시지를 추가했습니다

### 문서

- www.docker.io의 "Introduction"으로 연결되는 오래된 링크를 수정했습니다
+ 화면이 넓어지면 문서도 넓어지도록 업데이트했습니다
- 원시 바이너리를 사용할 때 LXC를 설치해야 한다는 정보를 추가했습니다
* docker와 docker.io의 충돌을 구분하여 설명하도록 Fedora 문서를 업데이트했습니다
* 여러 GCE 영역에서 새 `-mtu` 플래그를 사용하는 방법에 관한 참고 사항을 추가했습니다
+ FrugalWare 설치 안내를 추가했습니다
+ `docker run`의 더 완전한 예제를 추가했습니다
- 특권 컨테이너를 만들고 시작하는 API 문서를 수정했습니다
- "/containers/create"에 누락된 "name" 매개변수 문서를 추가했습니다
* 필요한 커널 구성 중 일부를 확인하는 방법으로 `lxc-checkconfig`에 대한 언급을 추가했습니다
- 1.7 문서에 추가되었던 일부 내용으로 1.8 API 문서를 업데이트했습니다

### Hack

- 패키지 제작자 문서에 누락된 libdevmapper 의존성을 추가했습니다
* 최소 Go 요구 사항을 Go 1.2 이상으로 확정하여 업데이트했습니다
* Vagrantfile을 여러 군데 사소하게 개선했습니다
+ 컴파일할 때 dockerinit 검색 위치를 사용자 지정하는 기능을 추가했습니다(비표준 위치가 필요한 플랫폼의 패키지 제작자만 아주 제한적으로 사용해야 합니다)
+ coverprofile 생성 보고를 추가했습니다
- Go 빌드 플래그에 `-a`를 추가하여 stdlib를 수동으로 다시 컴파일할 필요를 없앴습니다
* Dockerfile을 더 표준적으로 만들고 빌드 중의 불필요한 경고를 줄이도록 업데이트했습니다
- `docker pull` 진행률 표시줄의 여러 표시 문제를 수정했습니다
* 더 많은 기타 패키지를 "pkg" 폴더 아래로 옮겼습니다
* "Dockerfile"이라는 이름의 파일에 자동으로 활성화되도록 TextMate 강조 표시를 업데이트했습니다
* 구문 강조 파일을 공통 "contrib/syntax" 디렉터리 아래로 재구성했습니다
* Ubuntu/Debian 설치 마지막에 busybox의 다운로드나 실행이 실패해도 실패하지 않도록 install.sh 스크립트(https://get.docker.io/)를 업데이트했습니다
* bash 자동 완성에 컨테이너 이름 지원을 추가했습니다

### 패키징

+ Darwin(Mac OS X)용 공식 Docker 클라이언트 바이너리를 추가했습니다
* deb 패키지에서 빈 "Vendor" 문자열을 제거하고 "License"를 추가했습니다
+ deb 패키지에 "/etc/default/docker"의 뼈대 버전을 추가했습니다

### 런타임

* tar를 제자리에서 풀도록 레이어 적용을 업데이트하여 화이트아웃을 처리하면서 불필요한 파일 변경을 피합니다
- tar 처리에서 mtime 비교의 허용 범위를 수정했습니다(GNU tar와 Go tar가 아직 1초 미만의 mtime 정밀도를 지원하지 않기 때문입니다)
* `docker top`을 순수 Go로 다시 구현하여 Docker-in-Docker 안에서도 더 일관되게 작동합니다(그 결과 일부 `lxc-ps` 버전에 있는 셸 주입 취약점이 제거됩니다)
+ 누락된 부분에 기본값을 넣어 `-H unix://`가 `-H tcp://`와 비슷하게 작동하도록 업데이트했습니다
- dockerinit 및 삭제되거나 교체된 docker 또는 dockerinit 파일과 관련된 예외적인 경우를 더 수정했습니다
* '.'을 포함하도록 컨테이너 이름 유효성 검사를 업데이트했습니다
- `-g`의 인수로 심볼릭 링크나 절대 경로가 아닌 경로를 사용할 때 예상대로 작동하도록 수정했습니다
* LXC 밖에서 외부 마운트를 처리하도록 업데이트하여 마운트의 사소한 특이 문제를 많이 수정하고 향후의 실행 백엔드와 기타 기능을 더 단순하게 만들었습니다
* `docker images -tree`의 모든 곳에서 올바른 상자 그리기 문자를 사용하도록 업데이트했습니다
* MTU 설정을 LXC 구성에서 netlink를 직접 사용하는 방식으로 옮겼습니다
* 희소 파일을 더 효율적으로 처리하도록 외부 tar 호출에 `-S` 옵션을 추가했습니다
+ 특히 레지스트리 요청을 위해 User-Agent 문자열에 아키텍처/OS 정보를 추가했습니다
+ MTU를 구성하는 `-mtu` 옵션을 Docker 데몬에 추가했습니다
- 오류가 발생하면 0이 아닌 종료 코드로 종료하도록 `docker build`를 수정했습니다
+ 호출할 때마다 수동으로 지정하지 않고 클라이언트의 `-H` 플래그를 구성할 수 있도록 `DOCKER_HOST` 환경 변수를 추가했습니다

## 0.7.2 (2013-12-16)

### 런타임

+ 생성 시 표준 정규식으로 컨테이너 이름의 유효성을 검사합니다
* 최대 이미지 깊이를 42에서 127로 늘렸습니다
* API 엔드포인트를 job API로 계속 옮겼습니다
+ CIDR로 동적 브리지 IP를 지정할 수 있는 -bip 플래그를 추가했습니다
- 특정 시스템에서 ipv6가 활성화되지 않은 경우에도 브리지를 만들 수 있습니다
* dockerinit 안에서 호스트 이름과 IP 주소를 설정합니다
* dockerinit 안에서 기능(capability)을 제거합니다
- 이미지에 심볼릭 링크가 있을 때의 호스트 볼륨을 수정했습니다
- 컨테이너가 실행 중이 아니더라도 어떤 컨테이너든 이미지에 의존하고 있으면 이미지 삭제를 방지합니다
* 새 진행률 표시를 사용하도록 docker push를 업데이트했습니다
* 볼륨을 검사할 때 unix 소켓을 마운트할 수 있도록 os.Lstat을 사용합니다
- 비활성 사용자 로그인 처리를 조정했습니다
- 이전 커널을 위해 devicemapper에 누락된 정의를 추가했습니다
- 컨테이너 유효성 검사 없이 태그 해제 작업을 할 수 있습니다
- docker build에 인증 구성을 추가했습니다

### 문서

* Docker 로깅에 관한 정보를 더 추가했습니다
+ RHEL 문서를 추가했습니다
* 컨테이너에서 실행되는 CMD를 변경하는 직접적인 예제를 추가했습니다
* Arch 설치 문서를 업데이트했습니다
+ Trusted Builds에 관한 절을 추가했습니다
+ 네트워크 문서 페이지를 추가했습니다

### 기타

+ 코드 커버리지 보고를 제공하는 새 cover 번들을 추가했습니다
* 통합 테스트를 번들로 분리했습니다
* Tianon을 hack 메인테이너로 지정했습니다
* 이미지를 작게 유지하기 위한 조정을 더 추가하여 mkimage-debootstrap을 업데이트했습니다
* https를 사용하여 설치 스크립트를 가져옵니다
* Go 1.2가 릴리스되었으므로 벤더링된 dotcloud/tar를 제거했습니다

## 0.7.1 (2013-12-05)

### 문서

+ @SvenDowideit을 문서 메인테이너로 추가했습니다
+ 링크 예제를 추가했습니다
+ 앰배서더 패턴에 관한 문서를 추가했습니다
+ Google Cloud Platform 문서를 추가했습니다
+ dockerfile 모범 사례를 추가했습니다
* RHEL 문서를 업데이트했습니다
* 레지스트리 문서를 업데이트했습니다
* Postgres 예제를 업데이트했습니다
* Ubuntu 설치 문서를 업데이트했습니다
* 원격 API 문서를 개선했습니다

### 런타임

+ docker inspect에 hostconfig를 추가했습니다
+ 로그를 스트리밍하는 `docker log -f`를 구현했습니다
+ 커널 버전 경고를 비활성화하는 환경 변수를 추가했습니다
+ `docker inspect`에 -format을 추가했습니다
+ 파일의 바인드 마운트를 지원합니다
- RHEL에서의 브리지 생성을 수정했습니다
- 이미지 크기 계산을 수정했습니다
- 브리지가 이미 있어도 iptables가 호출되도록 했습니다
- stderr만 연결할 때의 문제를 수정했습니다
- 컨테이너를 삭제할 때 init 레이어를 제거합니다
- 서로 다른 인터페이스에서 같은 포트를 바인딩하는 문제를 수정했습니다
- `docker build`가 이제 올바른 종료 코드를 반환합니다
- 올바른 포트를 표시하도록 `docker port`를 수정했습니다
- `docker build`가 이제 클라이언트 측에서 dockerfile이 있는지 확인합니다
- `docker attach`가 이제 올바른 종료 코드를 반환합니다
- 컨테이너가 존재하지 않으면 이름 항목을 제거합니다

### 레지스트리

* 진행률 표시줄을 개선하고 다운로드의 예상 완료 시간을 추가했습니다
* 동시에 풀하면 이제 실패하지 않고 첫 번째 풀이 끝날 때까지 기다립니다
- 레지스트리에 푸시할 때 최상위 레이어 이미지에만 태그를 지정합니다
- 오프라인 이미지 전송 문제를 수정했습니다
- 레지스트리의 비밀번호에 ':'을 사용할 수 없던 문제를 수정했습니다

### 기타

+ 디버그를 위한 pprof 핸들러를 추가했습니다
+ Makefile을 만들었습니다
* 이제 수정 사항이 포함된 stdlib tar를 사용합니다
* make.sh 테스트 스크립트를 개선했습니다
* 데몬에서 SIGQUIT을 처리합니다
* 테스트 중에 상세 출력을 비활성화했습니다
* 공식 빌드를 위해 go1.2로 업그레이드했습니다
* 단위 테스트를 개선했습니다
* 테스트 모음이 이제 하나가 실패해도 모든 테스트를 실행합니다
* C를 Go로 리팩터링했습니다(Devmapper)
- OS X 컴파일을 수정했습니다

## 0.7.0 (2013-11-25)

### 0.6.0 이후의 주목할 만한 기능

* 스토리지 드라이버: aufs, device-mapper, vfs 중에서 선택할 수 있습니다.
* 표준 Linux 지원: Docker가 이제 수정하지 않은 Linux 커널과 모든 주요 배포판에서 실행됩니다.
* 링크: 컨테이너를 서로 연결하여 복잡한 소프트웨어 스택을 구성할 수 있습니다.
* 컨테이너 이름 지정: 기억하기 쉬운 이름을 지정하여 컨테이너를 정리할 수 있습니다.
* 고급 포트 리디렉션: 인터페이스별로 포트 리디렉션을 지정하거나 민감한 포트를 비공개로 유지할 수 있습니다.
* 오프라인 전송: 정보 손실 없이 파일 시스템에 이미지를 푸시하고 풀할 수 있습니다.
* 품질: 수많은 버그 수정과 소소한 사용성 개선이 있습니다. 테스트 커버리지가 크게 늘었습니다.

## 0.6.7 (2013-11-21)

### 런타임

* 안정성을 개선하고 일부 경쟁 조건을 수정했습니다
* 컨테이너의 볼륨을 삭제할 때 마운트된 볼륨을 건너뜁니다.
* 레이어 크기 계산 수정: 하드 링크를 올바르게 처리합니다
* docker cp CONTAINER:PATH에 작업 경로를 사용합니다
* 임시 디렉터리가 정리되지 않던 문제를 수정했습니다
* docker ps의 속도를 높였습니다
* 이름 충돌 시 더 자세한 오류 메시지를 표시합니다
* 네임서버 정규식을 수정했습니다
* 항상 긴 ID를 반환합니다
* 컨테이너 재시작의 경쟁 조건을 수정했습니다
* docker stop;docker start에서 게시된 포트를 유지합니다
* Fedora에서의 컨테이너 네트워킹을 수정했습니다
* iptables에 "모든 주소"를 올바르게 표현합니다
* 고스트 컨테이너에 다시 연결할 때의 네트워크 설정을 수정했습니다
* 실행 중인 컨테이너가 이미지를 사용하고 있으면 삭제를 방지합니다
* 그래프의 읽기 작업에 잠금을 적용했습니다

### 원격 API

* docker rmi에서 전체 ID를 반환합니다

### 클라이언트

+ images에 -tree 옵션을 추가했습니다
+ 오프라인 이미지 전송
* 사용법 오류 시 상태 2로 종료하고 stderr에 사용법을 표시합니다
* SIGCHLD를 컨테이너로 전달하지 않습니다
* docker events -since에 문자열 타임스탬프를 사용합니다

### 기타

* go 1.2rc5로 업데이트했습니다
+ upstart에 /etc/default/docker 지원을 추가했습니다

## 0.6.6 (2013-11-06)

### 런타임

* 등록 시 컨테이너 이름을 보장합니다
* /etc/hosts의 회귀를 수정했습니다
+ 그래프의 쓰기 작업에 잠금을 추가했습니다
* 포트가 유효한지 확인합니다
* 고스트 컨테이너 네트워킹의 재시작 런타임 오류를 수정했습니다
+ 생성되는 이름의 풀을 늘리기 위해 색상과 동물을 더 추가했습니다
* docker inspect의 문제를 수정했습니다
+ apparmor 제한을 벗어나도록 했습니다
+ 파일을 사용하여 환경 변수를 설정합니다.
* docker insert가 무언가를 지우지 않도록 방지합니다
+ CreateBridgeIface에서 DNS 서버 충돌을 방지합니다
+ 서버 측에서 바인드 마운트의 유효성을 검사합니다
+ docker build에서 부모 이미지 구성을 사용합니다
* /etc/hosts의 회귀를 수정했습니다

### 클라이언트

+ 노출된 모든 포트를 게시하는 -P 플래그를 추가했습니다
+ docker history에 -notrunc와 -q 플래그를 추가했습니다
* docker commit, tag, import의 사용법을 수정했습니다
+ docker search에 별점, 신뢰할 수 있는 빌드, 라이브러리 플래그를 추가했습니다
* tty를 사용할 때의 docker logs를 수정했습니다

### 원격 API

* /events API가 헤더를 즉시 보내도록 했습니다
* docker top의 마지막 열을 나누지 않습니다
+ history에 크기를 추가했습니다

### 기타

+ Contrib: 데스크톱 통합. Firefox 사용 사례.
+ Dockerfile: go1.2rc3으로 올렸습니다

## 0.6.5 (2013-10-29)

### 런타임

+ 이제 컨테이너에 이름을 지정할 수 있습니다
+ 이제 서비스 검색을 위해 컨테이너를 서로 연결할 수 있습니다
+ 프로세스 관리자와 더 잘 통합되도록 'run -a', 'start -a', 'attach'가 컨테이너에 신호를 전달할 수 있습니다
+ 재부팅 후 비정상 종료된 컨테이너를 자동으로 시작합니다
+ 컨테이너 링크의 IP, 포트, 프로토콜을 별도의 환경 변수로 노출합니다
* 특정 IP에 포트를 게시할 수 있습니다
* 기본적으로 컨테이너 간 통신을 금지합니다
- Container.Attach에서 stdin의 ErrClosedPipe를 무시합니다
- 사용하지 않는 kernelVersion 필드를 제거했습니다
* 컨테이너에서 /mnt의 하위 디렉터리를 마운트할 때의 문제를 수정했습니다
- 이미지를 제거하는 동안의 태그 해제를 수정했습니다
* dockerinit 안에서 작업 디렉터리를 변경할 때 syscall.Chdir의 반환 값을 확인합니다

### 클라이언트

- 닫힌 파이프 오류를 피하도록 필요할 때만 hijack에 stdin을 전달합니다
* 명령줄 메서드 호출에서 리플렉션을 덜 사용합니다
- 컨테이너를 시작하기 전이 아니라 시작한 후에 tty 크기를 모니터링합니다
- log.Fatal 뒤의 쓸모없는 os.Exit() 호출을 제거했습니다

### Hack

+ 초기 init 스크립트 라이브러리와 Debian에서도 작동하는 더 안전한 Ubuntu 패키징 스크립트를 추가했습니다
* http_proxy를 사용하여 debootstrap을 호출하는 -p 옵션을 추가했습니다
- modprobe에 sudo/su를 사용하도록 $sh_c로 install.sh를 업데이트했습니다
* tar 인수로 --numeric-owner를 사용하도록 모든 mkimage 스크립트를 업데이트했습니다
* hack/make.sh를 자동으로 호출하고 빌드 및 테스트 문제가 있으면 중단하도록 hack/release.sh 프로세스를 업데이트했습니다

### 기타

* 문서: 예제의 nc 플래그를 수정했습니다
* 테스트: 경고를 제거하고 마운트 문제를 방지합니다
- 테스트: 테스트에서 경고를 피하도록 tty 크기 조정 로직을 변경했습니다
- 빌더: 상세 출력을 사용하는 docker build의 경쟁 조건을 수정했습니다
- 레지스트리: PushImageJSONIndex 메서드의 content-type을 수정했습니다
* Contrib: debian 및 Arch linux 서버 이미지를 생성하는 도우미 도구를 개선했습니다

## 0.6.4 (2013-10-16)

### 런타임

- Start()가 실패할 때 컨테이너를 정리하도록 추가했습니다
* utils/stdcopy.go에 더 나은 주석을 추가했습니다
* 오류 로깅을 위한 utils.Errorf를 추가했습니다
+ 종료 시 컨테이너를 제거하는 -rm을 docker run에 추가했습니다
- 실제로는 오류가 아닌 오류 메시지를 제거했습니다
- 볼륨이 있을 때의 `docker rm`을 수정했습니다
- HTTP 본문이 닫히지 않을 수 있는 일부 오류 사례를 수정했습니다
- 잘못된 dockercfg 파일로 인한 패닉을 수정했습니다
- -i를 사용할 때의 attach 동작을 수정했습니다
* 상태에 종료 시간을 기록합니다.
- TempDir이 OS의 임시 디렉터리를 자동으로 사용하도록 빈 문자열을 사용합니다
- 네트워크 할당자를 반드시 닫도록 했습니다
+ 기본적으로 컨테이너를 자동으로 다시 시작합니다
* 벤더 kr/pty를 커밋 3b1f6487b로 올렸습니다 `(syscall.O_NOCTTY)`
* lxc: 컨테이너에서 set_file_cap 기능을 허용합니다
- run -rm을 CLI 전용으로 옮겼습니다
* stdout과 stderr를 분리했습니다
* 컨테이너에 항상 새 세션을 만듭니다

### 테스트

- 집계된 docker-ci 이메일 보고서를 추가했습니다
- 남은 컨테이너를 제거하는 정리를 추가했습니다
* docker-ci에 야간 릴리스를 추가했습니다
* auth.ResolveAuthConfig에 관한 테스트를 더 추가했습니다
- 테스트의 오류 몇 개를 제거했습니다
- TCP 및 UDP 프록시가 종료될 때 errClosing 오류를 처리합니다
* TESTFLAGS='-run TestName' make.sh로 특정 테스트만 실행합니다
* docker-ci가 닫히는 PR을 테스트하지 않도록 방지합니다
* 테스트에서 panic을 log.Fatal로 바꾸었습니다
- TestRunDetach 타임아웃을 늘렸습니다

### 문서

* Docker 인프라 문서의 초안을 추가했습니다
* CONTRIBUTING.md에 devenvironment 링크를 추가했습니다
* Ubuntu 문서에 `apt-get install curl`을 추가했습니다
* 수출 제한에 관한 설명을 추가했습니다
* .dockercfg 문서를 추가했습니다
* #1422 우회 방법에 관한 Gentoo 설치 참고 사항을 제거했습니다
* -v 옵션의 도움말 텍스트를 수정했습니다
* Ping 엔드포인트 문서를 수정했습니다
- ADD 명령 문서의 매개변수 이름을 수정했습니다
- 변경 로그의 아이러니한 오타를 수정했습니다
* postgres 예제의 여러 명령을 수정했습니다
* 문서를 편집하고 릴리스하는 방법을 문서화했습니다
- `postgresql_service.rst`를 사소하게 업데이트했습니다
* 기여자를 위해 LGTM 프로세스를 명확히 했습니다
- 패키지 이름의 오류를 바로잡았습니다
* `vagrant up`이 실제로 하는 일을 문서화했습니다
+ 문서 검색 결과를 개선했습니다
* API 1.5 문서의 공백을 정리했습니다
* MAINTAINER 예제 이메일에 꺾쇠괄호를 사용합니다
* archlinux.rst를 업데이트했습니다
+ 문서를 새 스타일로 변경했습니다. 버전 전환기가 포함됩니다.
* 서식을 정리하고 여러 줄 json에 관한 정보를 추가했습니다
* 레지스트리와 인덱스 REST API 문서를 개선했습니다
- 0.5.3 이후 업데이트되지 않은 docker-latest.tgz를 참조하는, 사용 중단된 업그레이드 안내를 교체했습니다
* 이제 정식 portage 트리에 포함되었으므로 Gentoo 설치 문서를 업데이트했습니다
* 기여자와 메인테이너를 위한 문서와 도구를 정리하고 재구성했습니다
- 사소한 철자 수정: protocoll -> protocol

### Contrib

* @honza의 Dockerfile용 vim 구문 강조를 추가했습니다
* mkimage-arch.sh를 추가했습니다
* zsh 자동 완성을 추가하기 위해 기여받은 자동 완성 스크립트를 재구성했습니다

### Hack

* vagrant 사용자를 docker 그룹에 추가했습니다
* "docker push"에 올바른 bash 자동 완성을 추가했습니다
* xz utils를 런타임 의존성으로 추가했습니다
* hack 및 Dockerfile 업데이트에 #2010의 정리/리팩터링 부분을 추가했습니다
+ contrib/mkimage-centos.sh를 (#1621에서) 다시 추가하고 관련 문서 링크도 추가했습니다
* #1920의 작은 make.sh 수정 사항 여러 개를 추가하고 출력을 더 일관되고 기여자 친화적으로 만들었습니다
+ hack/MAINTAINERS에 @tianon을 추가했습니다
* VirtualBox의 네트워크 성능을 개선했습니다
* 더 많은 사람이 사용할 수 있고 가능하면 공식 설치 방법(apt 저장소, portage 트리 등)을 사용하도록 install.sh를 개편했습니다
- contrib/mkimage-debian.sh의 apt 캐싱 방지를 수정했습니다
+ contrib에 Dockerfile.tmLanguage를 추가했습니다
* /etc/init/docker.conf를 구성 파일로 만들도록 FPM을 구성했습니다
* Vagrant VM에서 SSH Agent 전달을 활성화했습니다
* contrib/mkimage-debian.sh를 여러 군데 조금씩 조정하고 수정했습니다

### 기타

- 빌더: mergeConfig가 오류를 반환하면 빌드를 중단하고 중복된 오류 메시지를 수정했습니다
- 패키징: 사용 중단된 packaging 디렉터리를 제거했습니다
- 레지스트리: 로그인할 때 올바른 인증 구성을 사용합니다.
- 레지스트리: 정규식과 같아지도록 오류 메시지를 수정했습니다

## 0.6.3 (2013-09-23)

### 패키징

* ubuntu 패키지를 설치할 때 'docker' 그룹을 추가합니다
* tar 벤더 의존성을 업데이트했습니다
* HTTPS로 apt 키를 다운로드합니다

### 런타임

- 바인드 마운트가 아닌 볼륨에서만 복사하고 권한을 변경합니다
* volumes-from을 여러 개 사용할 수 있습니다
- STDIN에서의 HTTP 가져오기를 수정했습니다

### 문서

* 빌드 후 docker 바이너리를 추출하는 절을 업데이트했습니다
* 새 빌드 프로세스에 맞게 개발 환경 문서를 업데이트했습니다
* 문서에서 'base' 이미지를 제거했습니다

### 기타

- 클라이언트: 분리 문제를 수정했습니다
- 레지스트리: 인덱스와 일치하도록 정규식을 업데이트했습니다

## 0.6.2 (2013-09-17)

### 런타임

+ domainname 지원을 추가했습니다
+ path.Match를 사용한 이미지 필터링을 구현했습니다
* 불필요한 경고를 제거했습니다
* os/user 의존성을 제거했습니다
* 구성이 있을 때만 hostname 파일을 마운트합니다
* `docker login` 명령 안에서 신호를 처리합니다
- UID와 GID가 이제 볼륨에도 적용됩니다
- `docker start`가 오류 발생 시 오류 코드를 설정합니다
- `docker run`이 시작한 프로세스와 같은 오류 코드를 설정합니다

### 빌더

+ 중간 컨테이너를 제거하는 -rm 옵션을 추가했습니다
* RUN 명령에 여러 줄을 사용할 수 있습니다

### 레지스트리

* 비공개 레지스트리 로그인을 구현했습니다
- 푸시 문제를 수정했습니다

### 기타

+ Hack: 모든 의존성을 벤더링했습니다
* 원격 API: v1.5로 올렸습니다
* 패키징: hack/make.sh를 'bundle'마다 하나씩 작은 스크립트로 나누었습니다. test, binary, ubuntu 등이 있습니다.
* 문서: 전반적으로 개선했습니다

## 0.6.1 (2013-08-23)

### 레지스트리

* 레지스트리에 대한 API 호출에서 "meta" 헤더를 전달합니다

### 패키징

- 새 빌드 도구에서 올바른 upstart 스크립트를 사용합니다
- libffi를 소스에서 빌드하지 않고 libffi-dev를 사용합니다
- 중복된 mercurial 설치 명령을 제거했습니다

## 0.6.0 (2013-08-22)

### 런타임

+ 사용자 지정 lxc 옵션을 사용할 수 있는 lxc-conf 플래그를 추가했습니다
+ 작업 디렉터리를 설정하는 옵션을 추가했습니다
* LogEvent 테스트에 이미지 이름을 추가했습니다
+ -privileged 플래그와 관련 테스트, 문서, 예제를 추가했습니다
* /container/<name>/attach/ws에 websocket 지원을 추가했습니다
* net.ipv4.ip_forwarding = 0일 때의 경고를 추가했습니다
* 환경에 호스트 이름을 추가했습니다
* `docker version`에 마지막 안정 버전을 추가했습니다
- 병렬 풀의 경쟁 조건을 수정했습니다
- 부모 이미지별로 자식 이미지 목록을 생성하도록 Graph ByParent()를 수정했습니다.
- 오타 수정: fmt.Sprint -> fmt.Sprintf
- docker build의 사소한 \n 오류를 수정했습니다
* "Inject dockerinit at /.dockerinit"을 수정했습니다
* #910을 수정했습니다. docker info 출력에 사용자 이름을 표시합니다
* dockerbuilder에 Go 1.1.2를 사용합니다
* 채널에 range for 루프를 사용합니다
- server.ImageDelete에서 strings.Split(name, ":") 대신 utils.ParseRepositoryTag를 사용합니다
- CMD, ENTRYPOINT, attach 문서를 개선했습니다.
- 소켓 오류가 있을 때의 연결 메시지를 개선했습니다
- 필요할 때만 authConfig를 불러오고 쓸모없는 WARNING을 수정했습니다
- 이미지가 없을 때 사용된 태그를 표시합니다
* 볼륨을 만들기 전에 volumes-from을 적용합니다
- docker run이 SIGINT/SIGTERM을 처리하도록 했습니다
- .dockercfg를 읽을 수 없을 때의 비정상 종료를 방지합니다
- 설치 스크립트를 http가 아니라 https로 가져와야 합니다.
* API, 이슈 1471: 소켓 권한에 그룹을 사용합니다
- IPv4 포워딩을 올바르게 감지합니다
* /dev/shm을 tmpfs로 마운트합니다
- get.docker.io를 http에서 https로 전환했습니다
* 컨테이너로 향하는 트래픽을 사용자 영역 프록시가 처리하도록 했습니다
* "Host" 헤더의 값을 지정하도록 Docker CLI를 업데이트했습니다.
- EC2 DNS와의 충돌을 피하도록 네트워크 범위를 변경했습니다
- 레지스트리에 ping을 보낼 때의 연결 및 읽기 타임아웃을 줄였습니다
* 병렬 풀
- 마스크 없는 IP 주소를 표시하는 ip route를 처리합니다
* CMD 없이 ENTRYPOINT를 사용할 수 있습니다
- FQN 저장소 이름을 구문 분석할 때 항상 localhost를 도메인 이름으로 간주합니다
* 체크섬을 리팩터링했습니다

### 문서

* MongoDB 이미지 예제를 추가했습니다
* docker 그룹을 만들고 사용하는 안내를 추가했습니다
* 문서의 예제와 설치에 sudo를 추가했습니다
* ufw 문서를 추가했습니다
* ps -a에 대한 참조를 추가했습니다
* LXC를 기반으로 하는 Docker의 고수준 도구에 관한 정보를 추가했습니다.
* docker run -dns 문서의 오타를 수정했습니다
* ubuntu 설치 가이드의 오타를 수정했습니다
* docker 그룹 추가에 관한 문서를 수정했습니다
* 기본 -H 문서를 업데이트했습니다
* 빌드 의존성으로 readme를 업데이트했습니다
* ec2에서 Docker를 실행하는 데 Vagrant가 필요하지 않다고 설명하도록 amazon.rst를 업데이트했습니다
* 문서에 PostgreSQL 서비스 예제가 있습니다
* 기본적으로 linux-headers를 설치하도록 제안합니다.
* 트위터 핸들을 변경했습니다
* Amazon EC2 설치를 명확히 했습니다
* 'Base' 이미지는 사용 중단되었으며 더 이상 문서에서 참조해서는 안 됩니다.
* 공식적으로 지원되는 커널에 관한 참고 사항을 옮겼습니다
- Safari에서 로고가 찌그러지던 문제를 해결했습니다

### 빌더

+ Dockerfile에 USER 명령을 추가했습니다
+ Buildfile에 workdir 지원을 추가했습니다
* docker build에 캐시 사용 안 함을 추가했습니다
- docker build와 docker events 출력을 수정했습니다
- 알려진 명령만 빌드 단계로 셉니다
- 빌드 안의 ENV 명령이 매번 커밋을 수행하도록 했습니다
- docker build ADD에서 특정 경로를 금지합니다
- build 사용법에 저장소 이름(및 선택적으로 태그)을 표시합니다
- ADD가 모든 것을 0755로 만들도록 했습니다

### 원격 API

* 가장 최근 생성 날짜순으로 이미지를 정렬합니다.
* registry 모듈의 불투명한 요청을 다시 작업했습니다
* /events에 이미지 이름을 추가했습니다
* Content-Type을 구문 분석하는 데 mime 패키지를 사용합니다
* 650 http 유틸리티와 사용자 에이전트 필드

### Hack

+ Bash 자동 완성: 명령을 관련 상태의 컨테이너로 제한합니다
* docker-ci에 docker 의존성 커버리지 테스트를 추가했습니다

### 패키징

+ Docker-brew 0.5.2 지원 및 메모리 사용량 감소
* docker-ci에 새 docker 의존성을 추가했습니다
- "docker.upstart: avoid spawning a `sh` process"를 되돌렸습니다
+ Docker-brew와 Docker 표준 라이브러리
+ docker로 docker를 릴리스합니다
* get.docker.io에서 생성되는 upstart 스크립트를 수정했습니다
* 문서에서 맨페이지를 생성할 수 있도록 했습니다.
* Vagrant에서 데몬을 0.0.0.0에 바인딩하던 변경을 되돌렸습니다.

### 레지스터

* 인증 푸시를 개선했습니다
* 레지스트리 단위 테스트 + 모의 레지스트리

### 테스트

* buildbot에서 타임아웃을 방지하도록 TestKillDifferentUser를 개선했습니다
- TestBindMounts의 오타를 수정했습니다(이미지 없이 runContainer 호출)
* sleep에 의존하지 않도록 TestGetContainersTop을 개선했습니다
* 인터페이스 인덱스가 1이 아닌 경우(!= 1)를 허용하도록 lo 인터페이스 테스트를 완화했습니다
* docker-ci에 레지스트리 기능 테스트를 추가했습니다
* server와 utils에 테스트 몇 개를 추가했습니다

### 기타

* Contrib: bash 자동 완성 스크립트
* 클라이언트: 컨테이너의 파일/폴더를 호스트로 복사하는 docker cp 명령과 copy API 엔드포인트를 추가했습니다
* stdin에만 연결된 경우 stdout에서 읽지 않습니다

## 0.5.3 (2013-08-13)

### 런타임

* 소켓 권한에 docker 그룹을 사용합니다
- upstart 스크립트 안에서 셸을 생성합니다
- 마스크 없는 IP 주소를 표시하는 ip route를 처리합니다
- 환경에 호스트 이름을 추가했습니다

### 빌더

- 빌드 안의 ENV 명령이 매번 커밋을 수행하도록 했습니다

## 0.5.2 (2013-08-08)

* 빌더: docker build ADD에서 특정 경로를 금지합니다
- 런타임: EC2 DNS와의 충돌을 피하도록 네트워크 범위를 변경했습니다
* API: 데몬이 기본적으로 unix 소켓에서 수신 대기하도록 변경했습니다

## 0.5.1 (2013-07-30)

### 런타임

+ `docker top`에 `ps` 인수를 추가했습니다
+ 컨테이너 ID 파일(pidfile과 유사) 지원을 추가했습니다
+ 기본 환경에 container=lxc를 추가했습니다
+ `docker run -n`과 `docker -d -b=none`으로 네트워크 없는 컨테이너를 지원합니다
* 이제 stdout/stderr 로그를 같은 파일에 JSON으로 저장합니다
* 기본적으로 /16 IP 범위를 할당하고, 실패하면 /24로 대체합니다. 3개가 아니라 12개의 범위를 시도합니다.
* .dockercfg 형식을 json으로 변경하고 여러 원격 인증을 지원합니다
- 구성의 볼륨을 재정의하지 않습니다
- EXPOSE 재정의 문제를 수정했습니다

### API

+ Docker 클라이언트가 이제 useragent를 설정합니다(RFC 2616)
+ /events 엔드포인트를 추가했습니다

### 빌더

+ ADD 명령이 이제 URL을 이해합니다
+ CmdAdd와 CmdEnv가 이제 Dockerfile에서 설정한 ENV 변수를 따릅니다
- ADD 명령에서 디렉터리를 700 대신 755로 만듭니다

### Hack

* 도우미로 단위 테스트를 단순화했습니다
* docker.upstart 이벤트를 개선했습니다
* docker-ci에 커버리지 테스트를 추가했습니다

## 0.5.0 (2013-07-17)

### 런타임

+ 'docker top'으로 컨테이너 안에서 실행 중인 모든 프로세스를 나열합니다
+ 'docker run -v'로 호스트 디렉터리를 볼륨으로 마운트할 수 있습니다
+ 컨테이너가 공개 UDP 포트를 노출할 수 있습니다(예: '-p 123/udp')
+ 선택적으로 정확한 공개 포트를 지정할 수 있습니다(예: '-p 80:4500')
* 'docker login'이 추가 옵션을 지원합니다
- 이미지를 커밋할 때 컨테이너의 호스트 이름을 저장하지 않습니다.

### 레지스트리

+ Go 패키징 규칙에서 영감을 받은 새 이미지 이름 지정 체계로 레지스트리를 자유롭게 조합할 수 있습니다
- 비공개 레지스트리에 이미지를 업로드할 때의 문제를 수정했습니다

### 빌더

+ ENTRYPOINT 명령이 컨테이너의 기본 바이너리 진입점을 설정합니다
+ VOLUME 명령이 컨테이너의 일부를 영구 데이터로 표시합니다
* 'docker build'가 기본적으로 빌드의 전체 출력을 표시합니다

## 0.4.8 (2013-07-01)

+ 빌더: 새 빌드 작업 ENTRYPOINT가 컨테이너에 실행 가능한 진입점을 추가합니다.  - 런타임: 'docker run -d'가 컨테이너 ID를 더 이상 출력하지 않던 버그를 수정했습니다.
- 테스트: 테스트 모음의 문제를 수정했습니다

## 0.4.7 (2013-06-28)

### 원격 API

* 큰 파일을 다운로드하고 업로드할 때 진행률 표시줄이 더 빠르게 업데이트됩니다
- 선택적 unix 소켓 전송의 버그를 수정했습니다

### 런타임

* 커널 버전 감지를 개선했습니다
+ 'docker run -b'로 호스트 디렉터리를 볼륨으로 마운트할 수 있습니다
- stdin에만 연결할 때의 문제를 수정했습니다
* 여러 호스트에서 uid 불일치를 피하도록 'tar --numeric-owner'를 사용합니다

### Hack

* 테스트 모음과 개발 환경을 개선했습니다
* 단위 테스트에서 'os/user'에 대한 의존성을 제거했습니다

### 기타

* 레지스트리: 사용자 지정 레지스트리에 더 쉽게 푸시/풀할 수 있습니다
+ 문서: 용어 절을 추가했습니다

## 0.4.6 (2013-06-22)

- 런타임: 빈 이미지(와 볼륨)를 만들면 비정상 종료하던 버그를 수정했습니다.

## 0.4.5 (2013-06-21)

+ 빌더: 'docker build git://URL'이 원격 git 저장소를 가져와 빌드합니다
* 런타임: 'docker ps -s'가 선택적으로 컨테이너 크기를 출력합니다
* 테스트: 개선하고 단순화했습니다
- 런타임: 0.4.3에서 도입되어 logs 명령이 실패하던 회귀를 수정했습니다.
- 빌더: 단일 일반 파일에 ADD를 사용할 때의 회귀를 수정했습니다.

## 0.4.4 (2013-06-19)

- 빌더: 0.4.3에서 도입되어 새 클라이언트에서 빌드가 실패하던 회귀를 수정했습니다.

## 0.4.3 (2013-06-19)

### 빌더

+ 로컬 파일을 ADD하면 tar 아카이브를 감지하여 압축을 풉니다
* ADD 개선: 복사에 tar를 사용하고 로컬 아카이브의 압축을 자동으로 풉니다
* ADD가 'cp -ar'을 호출하는 대신 tar/untar로 복사합니다
* ADD의 동작이 (대부분) 하위 호환되고, 예측 가능하고, 잘 문서화되도록 수정했습니다.
- ADD가 첫 번째 명령이면 빌드가 실패하던 버그를 수정했습니다
* 'docker build'의 출력이 더 보기 좋아졌습니다

### 런타임

* bsdtar 의존성을 제거했습니다
* unix 소켓과 여러 -H 지원을 추가했습니다
* 실행 중인 컨테이너의 rm을 방지합니다
* go1.1 cookiejar를 사용합니다
- 실행 중인 TTY 컨테이너에서 분리할 때의 문제를 수정했습니다
- 단일 이미지/저장소의 병렬 푸시/풀을 금지합니다. `#311`이 해결됩니다
- 연결할 때 Run 명령 안의 경쟁 조건을 수정했습니다.

### 클라이언트

* 풀의 진행률 표시줄에 사람이 읽기 쉬운 크기(HumanReadable)를 표시합니다
* docker version의 git 커밋 출력을 수정했습니다

### API

* History API 호출에서 모든 태그를 보냅니다
* history 명령에 태그 조회를 추가했습니다. #882가 해결됩니다

### 문서

- irc bouncer 예제의 누락된 명령을 수정했습니다

## 0.4.2 (2013-06-17)

- 패키징: Ubuntu 버그를 우회하기 위해 버전을 올렸습니다

## 0.4.1 (2013-06-17)

### 원격 API

+ 교차 도메인 요청을 활성화하는 플래그를 추가했습니다
+ docker ps와 docker images에 이미지와 컨테이너 크기를 추가했습니다

### 런타임

+ 'docker -d -dns'로 호스트 전체의 DNS 구성을 설정합니다
+ 잘못된 DNS 구성을 감지하여 공개 기본값으로 바꿉니다
+ docker run <name>:<id>를 사용할 수 있습니다
+ 이제 공개 포트를 지정할 수 있습니다(예: -p 80:4500)
* 참조되지 않는 부모를 가비지 컬렉션하도록 이미지 제거를 개선했습니다

### 클라이언트

* inspect에 여러 매개변수를 사용할 수 있습니다
* `docker run`에서 hijack 전에 컨테이너 ID를 출력합니다

### 레지스트리

* 저장소 이름에 정규식 검사를 추가했습니다
* 인증을 클라이언트로 옮겼습니다
- 풀할 때의 로그인 확인을 제거했습니다

### 기타

* Vagrantfile: vagrantfile의 port_forward에 REST API 포트를 추가했습니다
* Go 1.1로 업그레이드했습니다
- 빌더: Dockerfile의 마지막 줄이 \n으로 끝나지 않아도 무시하지 않습니다

## 0.4.0 (2013-06-03)

### 빌더

+ 빌더를 소개합니다
+ 'docker build'는 Dockerfile이 있는 소스 저장소에서 컨테이너를 레이어별로 빌드합니다

### 원격 API

+ 원격 API를 소개합니다
+ 간단한 HTTP/json API를 사용하여 프로그래밍 방식으로 Docker를 제어합니다

### 런타임

* 안정성과 사용성을 다양하게 개선했습니다

## 0.3.4 (2013-05-30)

### 빌더

+ 'docker build'는 Dockerfile이 있는 소스 저장소에서 컨테이너를 레이어별로 빌드합니다
+ 'docker build -t FOO'는 새로 빌드한 컨테이너에 FOO 태그를 적용합니다.

### 런타임

+ 대화형 TTY가 창 크기 조정을 올바르게 처리합니다
* 레이어 간에 구성을 병합하는 방식을 수정했습니다

### 원격 API

+ 'docker run'에서 stdout과 stderr를 분리합니다
+ 선택적으로 다른 IP와 포트에서 수신 대기합니다(위험은 사용자가 감수해야 합니다)

### 문서

* 설치 안내를 개선했습니다.

## 0.3.3 (2013-05-23)

- 레지스트리: 푸시 회귀를 수정했습니다
- 다양한 버그 수정

## 0.3.2 (2013-05-09)

### 레지스트리

* 체크섬 처리 과정을 개선했습니다
* 푸시하는 동안 진행률 표시줄이 제대로 표시되도록 크기를 사용합니다
* 푸시 속도를 높이기 위해 실제 아카이브가 있으면 사용합니다
- 푸시할 때의 오류 400을 수정했습니다

### 런타임

* 커밋할 때 실제 아카이브를 저장합니다

## 0.3.1 (2013-05-08)

### 빌더

+ docker 빌더에 자동 실행 기능을 구현했습니다
+ docker 빌더에 캐싱을 추가했습니다
+ 네이티브 API를 사용하는 docker 빌더를 최상위 명령으로 지원합니다
+ docker 빌더에 ENV를 구현했습니다
- 생성 전에 명령이 있는지 확인하고 이 사례의 단위 테스트를 추가했습니다
* 탭 대신 모든 공백 문자를 사용합니다

### 런타임

+ 디버그 정보에 go 버전을 추가했습니다
* 커널 버전 - flavor가 비어 있으면 대시를 표시하지 않습니다

### 레지스트리

+ 저장소를 검색하는 docker search 최상위 명령을 추가했습니다
- 특정 태그가 있는 공식 이미지의 풀을 수정했습니다
- 다른 사용자로 로그인하여 푸시하려고 할 때의 문제를 수정했습니다
* 체크섬 개선 - 비동기 계산

### 이미지

+ 이미지의 그래프를 dot(graphviz)으로 출력합니다
- ByParent 함수를 수정했습니다

### 문서

+ 새 소개와 개략적인 개요
+ docker 빌더 문서를 추가했습니다
- REST API 문서가 더 보기 좋도록 docker 문서의 CSS를 수정했습니다.
- CouchDB 예제 페이지 헤더의 실수를 수정했습니다
- README 서식을 수정했습니다
* www.docker.io 웹사이트를 업데이트했습니다.

### 기타

+ 웹사이트: 새로운 개략적인 개요
- Makefile: 특히 go1.1rc에서 컴파일할 수 있도록 "go get"을 "go get -d"로 바꾸었습니다
* 패키징: ubuntu 패키징. 이슈 #510: docker를 빌드하는 데 golang-stable PPA 패키지를 사용합니다

## 0.3.0 (2013-05-06)

### 런타임

- 명령이 있는지 확인하는 검사를 수정했습니다
- strings.Split은 일치하는 항목이 없으면 빈 문자열을 반환할 수 있습니다
- cgroup 메모리가 없을 때 인덱스가 범위를 벗어나 비정상 종료하던 문제를 수정했습니다

### 문서

* 다양한 개선
+ 새 예제: couchdb 데이터베이스 2개 간에 데이터 공유하기

### 기타

* Vagrant: /etc/apt에서 deb 줄을 하나만 사용합니다
+ 레지스트리: 새 레지스트리를 구현했습니다

## 0.2.2 (2013-05-03)

+ 데이터 볼륨 지원('docker run -v=PATH')
+ 컨테이너 간에 데이터 볼륨 공유('docker run -volumes-from')
+ 문서를 개선했습니다
* Go 1.0.3으로 업그레이드했습니다
* 기여자를 위한 개발 환경을 다양하게 업그레이드했습니다

## 0.2.1 (2013-05-01)

+ 'docker commit -run'은 명령, 포트 등의 기본 런타임 옵션을 레이어와 함께 묶습니다.
* Vagrant에서의 설치 과정을 개선했습니다
+ 새 Dockerfile 작업: "maintainer"
+ 새 Dockerfile 작업: "expose"
+ 새 Dockerfile 작업: "cmd"
+ Debian 기본 레이어를 빌드하는 Contrib 스크립트
+ 'docker -d -r': 데몬이 시작할 때 비정상 종료된 컨테이너를 다시 시작합니다
* 런타임: 테스트 커버리지를 개선했습니다

## 0.2.0 (2013-04-23)

- 런타임: 고스트 컨테이너를 종료하고 기다릴 수 있습니다
* 문서: 설치 안내를 업데이트했습니다
- 패키징: Vagrantfile을 수정했습니다
- 개발: 바이너리와 ubuntu 패키지 릴리스를 자동화했습니다
+ 변경 로그를 추가했습니다
- 다양한 버그 수정

## 0.1.8 (2013-04-22)

- cgroup 기능을 동적으로 감지합니다
- 3.8 미만의 커널(<3.8)에서 안정성 경고를 표시합니다
- 'docker push'가 메모리 대신 디스크에 버퍼링합니다
- 제거된 파일에 대한 'docker diff'를 수정했습니다
- 고스트 컨테이너에 대한 'docker stop'을 수정했습니다
- pidfile 처리를 수정했습니다
- 다양한 버그 수정과 안정성 개선

## 0.1.7 (2013-04-18)

- localhost에서 컨테이너 포트를 사용할 수 있습니다
- 'docker ps'가 할당된 TCP 포트를 표시합니다
- 기여자가 'make hack'을 실행하여 지속적 통합 VM을 시작할 수 있습니다
- ubuntu 패키징과 업로드를 간소화했습니다
- 다양한 버그 수정과 안정성 개선

## 0.1.6 (2013-04-17)

- 'docker commit -author'로 이미지의 작성자를 기록합니다

## 0.1.5 (2013-04-17)

- 독립 실행형 모드를 비활성화했습니다
- 'docker -d -dns'로 사용자 지정 DNS 확인자를 사용합니다
- 고스트 컨테이너를 감지합니다
- 누락된 시스템 기능의 진단을 개선했습니다
- 컴파일 시 메모리 제한을 비활성화할 수 있습니다
- debian 패키징을 추가했습니다
- 문서: Arch Linux에 설치하기
- 문서: docker에서 Redis 실행하기
- lxc 0.9 호환성을 수정했습니다
- aufs 모듈을 자동으로 불러옵니다
- 다양한 버그 수정과 안정성 개선

## 0.1.4 (2013-04-09)

- TTY 에뮬레이션을 완전히 지원합니다
- 이스케이프 시퀀스 `C-p C-q`로 TTY 세션에서 분리합니다
- 다양한 버그 수정과 안정성 개선
- 사소한 UI 개선
- 자체 브리지 인터페이스 'docker0'을 자동으로 만듭니다

## 0.1.3 (2013-04-04)

- '-p :PORT'로 TCP 프런트엔드 포트를 선택합니다
- 레이어 형식에 버전을 지정합니다
- 프로세스 관리자의 안정성을 크게 개선했습니다
- 다양한 버그 수정과 안정성 개선

## 0.1.2 (2013-04-03)

- 'docker run -h'로 컨테이너 호스트 이름을 설정합니다
- 'docker run -a [stdin[,stdout[,stderr]]]'로 실행 시 선택적으로 연결합니다
- 다양한 버그 수정과 안정성 개선
- UI를 다듬었습니다
- 푸시/풀의 진행률 표시줄
- 기본적으로 XZ 압축을 사용합니다
- IP 할당자를 지연 방식으로 만들었습니다

## 0.1.1 (2013-03-31)

- 편의를 위해 축약 ID를 표시합니다
- 프로세스 관리를 안정화했습니다
- 레이어에 커밋 메시지를 포함할 수 있습니다
- 'docker attach'를 단순화했습니다
- 다시 연결하는 기능의 지원을 수정했습니다
- 다양한 버그 수정과 안정성 개선
- 실행 시 자동 다운로드
- 푸시할 때 자동 로그인
- 문서를 보강했습니다

## 0.1.0 (2013-03-23)

최초 공개 릴리스

- 이미지를 푸시/풀하기 위해 레지스트리를 구현했습니다
- TCP 포트 할당
- Linux에서 termcaps를 수정했습니다
- 문서를 추가했습니다
- Vagrantfile로 Vagrant 지원을 추가했습니다
- 단위 테스트를 추가했습니다
- 이미지를 쉽게 관리할 수 있도록 저장소/태그를 추가했습니다
- 레이어 구현을 개선했습니다
