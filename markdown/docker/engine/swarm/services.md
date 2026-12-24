<!-- 원문: https://docs.docker.com/engine/swarm/services/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Swarm에 서비스 배포하기

Swarm 서비스는 선언적 모델을 사용합니다. 즉 서비스의 원하는 상태를 정의하고, 이 상태를 유지하는 일은 Docker에 맡깁니다. 상태에는 다음과 같은 정보가 포함됩니다(이에 국한되지 않습니다).

- 서비스 컨테이너가 실행해야 하는 이미지 이름과 태그
- 서비스에 참여하는 컨테이너 수
- Swarm 외부의 클라이언트에 포트를 노출하는지 여부
- Docker가 시작될 때 서비스를 자동으로 시작해야 하는지 여부
- 서비스가 다시 시작될 때의 구체적인 동작(예: 롤링 재시작 사용 여부)
- 서비스가 실행될 수 있는 노드의 특성(예: 자원 제약과 배치 선호도)

Swarm 모드의 개요는 [Swarm 모드 핵심 개념](key-concepts.md)을 참고하세요. 서비스가 동작하는 방식의 개요는 [서비스의 동작 방식](how-swarm-mode-works/services.md)을 참고하세요.

## 서비스 만들기

추가 구성 없이 복제본이 하나인 서비스를 만들려면 이미지 이름만 제공하면 됩니다. 이 명령은 무작위로 생성된 이름을 사용하고 게시된 포트가 없는 Nginx 서비스를 시작합니다. 이 Nginx 서비스와는 상호 작용할 수 없으므로 단순한 예일 뿐입니다.

```console
$ docker service create nginx
```

서비스는 사용 가능한 노드에 스케줄링됩니다. 서비스가 만들어지고 성공적으로 시작되었는지 확인하려면 `docker service ls` 명령을 사용합니다.

```console
$ docker service ls

ID                  NAME                MODE                REPLICAS            IMAGE                                                                                             PORTS
a3iixnklxuem        quizzical_lamarr    replicated          1/1                 docker.io/library/nginx@sha256:41ad9967ea448d7c2b203c699b429abe1ed5af331cd92533900c6d77490e0268
```

만든 서비스가 항상 바로 실행되는 것은 아닙니다. 이미지를 사용할 수 없거나, 서비스에 구성한 요구 사항을 충족하는 노드가 없거나, 그 밖의 이유로 서비스가 대기 상태에 있을 수 있습니다. 자세한 내용은 [대기 중인 서비스](how-swarm-mode-works/services.md#pending-services)를 참고하세요.

서비스 이름을 제공하려면 `--name` 플래그를 사용합니다.

```console
$ docker service create --name my_web nginx
```

독립 실행형 컨테이너와 마찬가지로 이미지 이름 뒤에 명령을 추가해 서비스의 컨테이너가 실행할 명령을 지정할 수 있습니다. 이 예는 `alpine` 이미지를 사용하고 `ping docker.com` 명령을 실행하는 `helloworld`라는 서비스를 시작합니다.

```console
$ docker service create --name helloworld alpine ping docker.com
```

서비스가 사용할 이미지 태그를 지정할 수도 있습니다. 이 예는 앞의 예를 수정해 `alpine:3.6` 태그를 사용합니다.

```console
$ docker service create --name helloworld alpine:3.6 ping docker.com
```

이미지 태그 확인에 대한 자세한 내용은 [서비스가 사용할 이미지 버전 지정하기](#specify-the-image-version-a-service-should-use)를 참고하세요.

### Swarm용 gMSA

!!! note "Note"

    이 예는 Windows 컨테이너에서만 동작합니다.

이제 Swarm에서는 Active Directory 인증을 사용하는 애플리케이션의 요구 사항인 gMSA 자격 증명 사양으로 Docker config를 사용할 수 있습니다. 이를 통해 자격 증명 사양을 사용하는 노드에 배포하는 부담이 줄어듭니다.

다음 예에서는 gMSA와 해당 자격 증명 사양(credspec.json)이 이미 있고, 배포 대상 노드가 gMSA에 맞게 올바르게 구성되어 있다고 가정합니다.

config를 자격 증명 사양으로 사용하려면 먼저 자격 증명 사양이 들어 있는 Docker config를 만듭니다.

```console
$ docker config create credspec credspec.json
```

이제 credspec이라는 Docker config가 있어야 하며, 이 자격 증명 사양을 사용해 서비스를 만들 수 있습니다. 이렇게 하려면 다음과 같이 --credential-spec 플래그에 config 이름을 사용합니다.

```console
$ docker service create --credential-spec="config://credspec" <your image>
```

서비스는 시작할 때 gMSA 자격 증명 사양을 사용하지만, 일반적인 Docker config(--config 플래그를 전달해 사용)와 달리 자격 증명 사양은 컨테이너에 마운트되지 않습니다.

### 비공개 레지스트리의 이미지를 사용해 서비스 만들기

로그인이 필요한 비공개 레지스트리에 이미지가 있다면 로그인한 다음 `docker service create`에 `--with-registry-auth` 플래그를 사용합니다. 이미지가 비공개 레지스트리인 `registry.example.com`에 저장되어 있다면 다음과 같은 명령을 사용합니다.

```console
$ docker login registry.example.com

$ docker service  create \
  --with-registry-auth \
  --name my_service \
  registry.example.com/acme/my_image:latest
```

이 명령은 암호화된 WAL 로그를 사용해 로컬 클라이언트의 로그인 토큰을 서비스가 배포되는 Swarm 노드로 전달합니다. 노드는 이 정보를 사용해 레지스트리에 로그인하고 이미지를 가져올 수 있습니다.

### 관리형 서비스 계정에 자격 증명 사양 제공하기

Enterprise Edition 3.0에서는 Docker config 기능을 사용해 gMSA(Group Managed Service Account) 자격 증명을 중앙에서 배포하고 관리해 보안이 향상되었습니다. 이제 Swarm에서 Docker config를 gMSA 자격 증명 사양으로 사용할 수 있으므로, 자격 증명 사양을 사용하는 노드에 배포하는 부담이 줄어듭니다.

!!! note "Note"

    이 옵션은 Windows 컨테이너를 사용하는 서비스에만 적용할 수 있습니다.

자격 증명 사양 파일은 런타임에 적용되므로 호스트 기반 자격 증명 사양 파일이나 레지스트리 항목이 필요 없습니다. gMSA 자격 증명은 워커 노드의 디스크에 기록되지 않습니다. 컨테이너가 시작되기 전에 swarm kit 워커 노드를 실행하는 Docker Engine에서 자격 증명 사양을 사용할 수 있게 만들 수 있습니다. gMSA 기반 config를 사용해 서비스를 배포하면 자격 증명 사양은 그 서비스에 있는 컨테이너의 런타임에 직접 전달됩니다.

`--credential-spec`은 다음 형식 중 하나여야 합니다.

- `file://<filename>`: 참조하는 파일은 docker 데이터 디렉터리의 `CredentialSpecs` 하위 디렉터리에 있어야 합니다. Windows에서 docker 데이터 디렉터리의 기본값은 `C:\ProgramData\Docker\`입니다. 예를 들어 `file://spec.json`을 지정하면 `C:\ProgramData\Docker\CredentialSpecs\spec.json`을 로드합니다.
- `registry://<value-name>`: 데몬 호스트의 Windows 레지스트리에서 자격 증명 사양을 읽습니다.
- `config://<config-name>`: config 이름은 CLI에서 config ID로 자동 변환됩니다. 지정한 `config`에 들어 있는 자격 증명 사양이 사용됩니다.

다음의 간단한 예는 Active Directory(AD) 인스턴스에서 gMSA 이름과 JSON 내용을 가져옵니다.

```console
$ name="mygmsa"
$ contents="{...}"
$ echo $contents > contents.json
```

배포 대상 노드가 gMSA에 맞게 올바르게 구성되어 있는지 확인하세요.

config를 자격 증명 사양으로 사용하려면 `credpspec.json`이라는 자격 증명 사양 파일로 Docker config를 만듭니다. `config`의 이름은 원하는 대로 지정할 수 있습니다.

```console
$ docker config create --label com.docker.gmsa.name=mygmsa credspec credspec.json
```

이제 이 자격 증명 사양을 사용해 서비스를 만들 수 있습니다. `--credential-spec` 플래그에 config 이름을 지정합니다.

```console
$ docker service create --credential-spec="config://credspec" <your image>
```

서비스는 시작할 때 gMSA 자격 증명 사양을 사용하지만, 일반적인 Docker config(--config 플래그를 전달해 사용)와 달리 자격 증명 사양은 컨테이너에 마운트되지 않습니다.

## 서비스 업데이트하기

`docker service update` 명령을 사용해 기존 서비스의 거의 모든 것을 변경할 수 있습니다. 서비스를 업데이트하면 Docker는 컨테이너를 중지하고 새 구성으로 다시 시작합니다.

Nginx는 웹 서비스이므로 Swarm 외부의 클라이언트에 80번 포트를 게시하면 훨씬 더 유용합니다. 서비스를 만들 때 `-p` 또는 `--publish` 플래그를 사용해 이를 지정할 수 있습니다. 기존 서비스를 업데이트할 때 사용하는 플래그는 `--publish-add`입니다. 이전에 게시한 포트를 제거하는 `--publish-rm` 플래그도 있습니다.

앞 절의 `my_web` 서비스가 아직 있다고 가정하고, 다음 명령을 사용해 80번 포트를 게시하도록 업데이트합니다.

```console
$ docker service update --publish-add 80 my_web
```

제대로 동작했는지 확인하려면 `docker service ls`를 사용합니다.

```console
$ docker service ls

ID                  NAME                MODE                REPLICAS            IMAGE                                                                                             PORTS
4nhxl7oxw5vz        my_web              replicated          1/1                 docker.io/library/nginx@sha256:41ad9967ea448d7c2b203c699b429abe1ed5af331cd92533900c6d77490e0268   *:0->80/tcp
```

포트 게시가 동작하는 방식에 대한 자세한 내용은 [포트 게시하기](#publish-ports)를 참고하세요.

실행하는 이미지 이름과 태그를 포함해 기존 서비스의 거의 모든 구성 세부 사항을 업데이트할 수 있습니다. [만든 후 서비스의 이미지 업데이트하기](#update-a-services-image-after-creation)를 참고하세요.

## 서비스 제거하기

서비스를 제거하려면 `docker service remove` 명령을 사용합니다. `docker service ls` 명령의 출력에 표시된 ID나 이름으로 서비스를 제거할 수 있습니다. 다음 명령은 `my_web` 서비스를 제거합니다.

```console
$ docker service remove my_web
```

## 서비스 구성 세부 정보

다음 절에서는 서비스 구성에 관한 세부 정보를 제공합니다. 이 주제에서 모든 플래그나 시나리오를 다루지는 않습니다. 서비스를 만들 때 구성을 정의할 수 있는 거의 모든 경우, 기존 서비스의 구성도 비슷한 방식으로 업데이트할 수 있습니다.

[`docker service create`](https://docs.docker.com/reference/cli/docker/service/create/)와 [`docker service update`](https://docs.docker.com/reference/cli/docker/service/update/)의 명령줄 레퍼런스를 참고하거나, 이 명령 중 하나를 `--help` 플래그와 함께 실행하세요.

### 런타임 환경 구성하기

컨테이너의 런타임 환경에 다음 옵션을 구성할 수 있습니다.

* `--env` 플래그를 사용하는 환경 변수
* `--workdir` 플래그를 사용하는 컨테이너 안의 작업 디렉터리
* `--user` 플래그를 사용하는 사용자 이름 또는 UID

다음 서비스의 컨테이너에는 환경 변수 `$MYVAR`이 `myvalue`로 설정되어 있고, `/tmp/` 디렉터리에서 `my_user` 사용자로 실행됩니다.

```console
$ docker service create --name helloworld \
  --env MYVAR=myvalue \
  --workdir /tmp \
  --user my_user \
  alpine ping docker.com
```

### 기존 서비스가 실행하는 명령 업데이트하기

기존 서비스가 실행하는 명령을 업데이트하려면 `--args` 플래그를 사용할 수 있습니다. 다음 예는 `helloworld`라는 기존 서비스가 이전에 실행하던 명령 대신 `ping docker.com` 명령을 실행하도록 업데이트합니다.

```console
$ docker service update --args "ping docker.com" helloworld
```

### 서비스가 사용할 이미지 버전 지정하기

사용할 이미지의 버전에 관한 세부 정보를 지정하지 않고 서비스를 만들면 서비스는 `latest` 태그가 지정된 버전을 사용합니다. 원하는 결과에 따라 몇 가지 방법으로 서비스가 특정 버전의 이미지를 사용하도록 강제할 수 있습니다.

이미지 버전은 여러 가지 방법으로 나타낼 수 있습니다.

- 태그를 지정하면 매니저(또는 [콘텐츠 신뢰](../security/trust/index.md)를 사용하는 경우 Docker 클라이언트)가 그 태그를 다이제스트로 확인합니다. 워커 노드가 컨테이너 태스크를 만들라는 요청을 받으면 워커 노드에는 태그가 아니라 다이제스트만 보입니다.

    ```console
    $ docker service create --name="myservice" ubuntu:16.04
    ```

    `ubuntu:16.04` 같은 일부 태그는 개별 릴리스를 나타냅니다. 이런 태그는 시간이 지나도 거의 항상 안정적인 다이제스트로 확인됩니다. 가능하면 이런 종류의 태그를 사용하는 것이 좋습니다.

    `latest`나 `nightly` 같은 다른 유형의 태그는 이미지 작성자가 태그를 얼마나 자주 업데이트하느냐에 따라 새 다이제스트로 자주 확인될 수 있습니다. 서로 다른 서비스 복제본 태스크가 서로 다른 이미지 버전을 사용하는 것을 방지하려면 자주 업데이트되는 태그로 서비스를 실행하지 않는 것이 좋습니다.

- 버전을 전혀 지정하지 않으면 관례에 따라 이미지의 `latest` 태그가 다이제스트로 확인됩니다. 워커는 서비스 태스크를 만들 때 이 다이제스트의 이미지를 사용합니다.

    따라서 다음 두 명령은 동일합니다.

    ```console
    $ docker service create --name="myservice" ubuntu

    $ docker service create --name="myservice" ubuntu:latest
    ```

- 다이제스트를 직접 지정하면 서비스 태스크를 만들 때 항상 정확히 그 버전의 이미지가 사용됩니다.

    ```console
    $ docker service create \
        --name="myservice" \
        ubuntu:16.04@sha256:35bc48a1ca97c3971611dc4662d08d131869daa692acb281c7e9e052924e38b1
    ```

서비스를 만들면 이미지의 태그는 **서비스를 만드는 시점에** 태그가 가리키는 특정 다이제스트로 확인됩니다. 해당 서비스의 워커 노드는 서비스를 명시적으로 업데이트하지 않는 한 그 특정 다이제스트를 계속 사용합니다. 이 기능은 모든 서비스 태스크가 같은 버전의 이미지를 사용하도록 보장하므로 `latest`처럼 자주 바뀌는 태그를 사용할 때 특히 중요합니다.

!!! note "Note"

    [콘텐츠 신뢰](../security/trust/index.md)가 활성화되어 있으면 클라이언트는 이미지가 서명되었는지 확인하기 위해 Swarm 매니저에 연결하기 전에 실제로 이미지의 태그를 다이제스트로 확인합니다. 따라서 콘텐츠 신뢰를 사용하면 Swarm 매니저는 미리 확인된 요청을 받습니다. 이 경우 클라이언트가 이미지를 다이제스트로 확인할 수 없으면 요청이 실패합니다.

매니저가 태그를 다이제스트로 확인할 수 없으면 각 워커 노드가 태그를 다이제스트로 확인해야 하며, 노드마다 다른 버전의 이미지를 사용할 수 있습니다. 이런 일이 발생하면 자리표시자가 실제 정보로 대체된 다음과 같은 경고가 기록됩니다.

```text
unable to pin image <IMAGE-NAME> to digest: <REASON>
```

이미지의 현재 다이제스트를 보려면 `docker inspect <IMAGE>:<TAG>` 명령을 실행하고 `RepoDigests` 줄을 찾으세요. 다음은 이 내용을 작성한 시점의 `ubuntu:latest`의 현재 다이제스트입니다. 출력은 명확하게 보이도록 잘라 냈습니다.

```console
$ docker inspect ubuntu:latest
```

```json
"RepoDigests": [
    "ubuntu@sha256:35bc48a1ca97c3971611dc4662d08d131869daa692acb281c7e9e052924e38b1"
],
```

서비스를 만든 뒤에는 아래 설명처럼 `--image` 플래그와 함께 `docker service update`를 명시적으로 실행하지 않는 한 이미지가 업데이트되지 않습니다. 서비스 확장, 네트워크나 볼륨 추가 또는 제거, 서비스 이름 변경 같은 다른 업데이트 작업이나 그 밖의 어떤 유형의 업데이트 작업도 서비스의 이미지를 업데이트하지 않습니다.

### 만든 후 서비스의 이미지 업데이트하기

각 태그는 Git 해시와 비슷하게 다이제스트를 나타냅니다. `latest` 같은 일부 태그는 새 다이제스트를 가리키도록 자주 업데이트됩니다. `ubuntu:16.04` 같은 다른 태그는 릴리스된 소프트웨어 버전을 나타내며, 새 다이제스트를 가리키도록 업데이트되는 일이 거의 없을 것으로 예상됩니다. 서비스를 만들면 `--image` 플래그와 함께 `service update`를 사용해 서비스를 업데이트할 때까지 이미지의 특정 다이제스트로만 태스크를 만들도록 제한됩니다.

`--image` 플래그와 함께 `service update`를 실행하면 Swarm 매니저는 Docker Hub나 비공개 Docker 레지스트리에 태그가 현재 가리키는 다이제스트를 쿼리하고, 그 다이제스트를 사용하도록 서비스 태스크를 업데이트합니다.

!!! note "Note"

    [콘텐츠 신뢰](../security/trust/index.md)를 사용하면 Docker 클라이언트가 이미지를 확인하고, Swarm 매니저는 태그가 아니라 이미지와 다이제스트를 받습니다.

일반적으로 매니저는 태그를 새 다이제스트로 확인할 수 있으며, 서비스가 업데이트되어 새 이미지를 사용하도록 각 태스크가 다시 배포됩니다. 매니저가 태그를 확인할 수 없거나 다른 문제가 발생하는 경우 어떤 일이 일어나는지는 다음 두 절에서 간략히 설명합니다.

#### 매니저가 태그를 확인하는 경우

Swarm 매니저가 이미지 태그를 다이제스트로 확인할 수 있으면 워커 노드에 태스크를 다시 배포하고 그 다이제스트의 이미지를 사용하도록 지시합니다.

- 워커가 그 다이제스트의 이미지를 캐시해 두었다면 캐시된 이미지를 사용합니다.

- 그렇지 않으면 Docker Hub나 비공개 레지스트리에서 이미지를 가져오려고 시도합니다.

    - 성공하면 새 이미지를 사용해 태스크가 배포됩니다.

    - 워커가 이미지를 가져오지 못하면 서비스는 그 워커 노드에 배포되지 못합니다. Docker는 태스크 배포를 다시 시도하며, 다른 워커 노드에 배포할 수도 있습니다.

#### 매니저가 태그를 확인할 수 없는 경우

Swarm 매니저가 이미지를 다이제스트로 확인할 수 없더라도 방법이 없는 것은 아닙니다.

- 매니저는 워커 노드에 그 태그의 이미지를 사용해 태스크를 다시 배포하도록 지시합니다.

- 워커에 그 태그로 확인되는 로컬 캐시 이미지가 있으면 그 이미지를 사용합니다.

- 워커에 그 태그로 확인되는 로컬 캐시 이미지가 없으면 워커는 Docker Hub나 비공개 레지스트리에 연결해 그 태그의 이미지를 가져오려고 시도합니다.

    - 성공하면 워커는 그 이미지를 사용합니다.

    - 실패하면 태스크는 배포되지 못하고, 매니저는 태스크 배포를 다시 시도하며, 다른 워커 노드에 배포할 수도 있습니다.

### 포트 게시하기

Swarm 서비스를 만들 때 두 가지 방법으로 그 서비스의 포트를 Swarm 외부의 호스트에 게시할 수 있습니다.

- [라우팅 메시를 이용할 수 있습니다](#publish-a-services-ports-using-the-routing-mesh). 서비스 포트를 게시하면 해당 노드에서 서비스의 태스크가 실행 중인지와 관계없이 Swarm이 모든 노드의 대상 포트에서 서비스에 접근할 수 있게 합니다. 이 방법은 덜 복잡하며 많은 유형의 서비스에 적합한 선택입니다.

- 서비스가 실행 중인 [Swarm 노드에 서비스 태스크의 포트를 직접 게시할 수 있습니다](#publish-a-services-ports-directly-on-the-swarm-node). 이 방법은 라우팅 메시를 우회하며, 자체 라우팅 프레임워크를 개발할 수 있는 등 최대한의 유연성을 제공합니다. 그러나 각 태스크가 실행되는 위치를 추적하고, 요청을 태스크로 라우팅하고, 노드 사이에 부하를 분산하는 일은 사용자의 책임입니다.

각 방법에 대한 자세한 정보와 사용 사례는 계속 읽어 보세요.

#### 라우팅 메시를 사용해 서비스의 포트 게시하기

서비스의 포트를 Swarm 외부에 게시하려면 `--publish <PUBLISHED-PORT>:<SERVICE-PORT>` 플래그를 사용합니다. Swarm은 모든 Swarm 노드의 게시된 포트에서 서비스에 접근할 수 있게 합니다. 외부 호스트가 어떤 Swarm 노드에서든 그 포트에 연결하면 라우팅 메시가 태스크로 라우팅합니다. 외부 호스트는 서비스와 상호 작용하기 위해 서비스 태스크의 IP 주소나 내부적으로 사용하는 포트를 알 필요가 없습니다. 사용자나 프로세스가 서비스에 연결하면 서비스 태스크를 실행하는 모든 워커 노드가 응답할 수 있습니다. Swarm 서비스 네트워킹에 대한 자세한 내용은 [Swarm 서비스 네트워크 관리하기](networking.md)를 참고하세요.

##### 예: 노드 10개로 된 Swarm에서 태스크 3개로 된 Nginx 서비스 실행하기

노드 10개로 된 Swarm이 있고, 여기에 태스크 3개를 실행하는 Nginx 서비스를 배포한다고 가정해 보겠습니다.

```console
$ docker service create --name my_web \
                        --replicas 3 \
                        --publish published=8080,target=80 \
                        nginx
```

태스크 3개는 최대 3개의 노드에서 실행됩니다. 어떤 노드가 태스크를 실행하는지 알 필요는 없습니다. 노드 10개 중 어느 노드의 8080번 포트에 연결하든 `nginx` 태스크 3개 중 하나에 연결됩니다. `curl`을 사용해 이를 테스트할 수 있습니다. 다음 예에서는 `localhost`가 Swarm 노드 중 하나라고 가정합니다. 그렇지 않거나 `localhost`가 호스트의 IP 주소로 확인되지 않으면 호스트의 IP 주소나 확인할 수 있는 호스트 이름으로 바꾸세요.

HTML 출력은 잘라 냈습니다.

```console
$ curl localhost:8080

<!DOCTYPE html>
<html>
<head>
<title>Welcome to nginx!</title>
...truncated...
</html>
```

이후의 연결은 같은 Swarm 노드로 라우팅될 수도 있고 다른 노드로 라우팅될 수도 있습니다.

#### Swarm 노드에 서비스의 포트를 직접 게시하기

애플리케이션 상태에 따라 라우팅을 결정해야 하거나 요청을 서비스의 태스크로 라우팅하는 과정을 완전히 제어해야 한다면 라우팅 메시가 애플리케이션에 적합하지 않을 수 있습니다. 서비스가 실행 중인 노드에 서비스의 포트를 직접 게시하려면 `--publish` 플래그에 `mode=host` 옵션을 사용합니다.

!!! note "Note"

    `mode=host`를 사용해 Swarm 노드에 서비스의 포트를 직접 게시하고 `published=<PORT>`도 설정하면, 주어진 Swarm 노드에서 그 서비스의 태스크를 하나만 실행할 수 있다는 암묵적인 제한이 생깁니다. 포트 정의 없이 `published`를 지정하면 Docker가 각 태스크에 임의의 포트를 할당하므로 이 제한을 우회할 수 있습니다.

    또한 `mode=host`를 사용하고 `docker service create`에 `--mode=global` 플래그를 사용하지 않으면, 작업을 라우팅하기 위해 어떤 노드가 서비스를 실행하고 있는지 알기 어렵습니다.

##### 예: 모든 Swarm 노드에서 `nginx` 웹 서버 서비스 실행하기

[nginx](https://hub.docker.com/_/nginx/)는 오픈 소스 리버스 프록시, 로드 밸런서, HTTP 캐시이자 웹 서버입니다. 라우팅 메시를 사용해 nginx를 서비스로 실행하면, 어떤 Swarm 노드에서든 nginx 포트에 연결했을 때 서비스를 실행하는 (사실상) 임의의 Swarm 노드의 웹 페이지가 표시됩니다.

다음 예는 Swarm의 각 노드에서 nginx를 서비스로 실행하고 각 Swarm 노드에서 nginx 포트를 로컬로 노출합니다.

```console
$ docker service create \
  --mode global \
  --publish mode=host,target=80,published=8080 \
  --name=nginx \
  nginx:latest
```

모든 Swarm 노드의 8080번 포트에서 nginx 서버에 접근할 수 있습니다. Swarm에 노드를 추가하면 그 노드에서 nginx 태스크가 시작됩니다. 어떤 Swarm 노드에서도 8080번 포트에 바인딩하는 다른 서비스나 컨테이너를 시작할 수 없습니다.

!!! note "Note"

    이는 순전히 설명을 위한 예입니다. 다중 계층 서비스를 위한 애플리케이션 계층 라우팅 프레임워크를 만드는 것은 복잡하며 이 주제의 범위를 벗어납니다.

### 서비스를 오버레이 네트워크에 연결하기

오버레이 네트워크를 사용해 Swarm 안에서 하나 이상의 서비스를 연결할 수 있습니다.

먼저 매니저 노드에서 `docker network create` 명령에 `--driver overlay` 플래그를 사용해 오버레이 네트워크를 만듭니다.

```console
$ docker network create --driver overlay my-network
```

Swarm 모드에서 오버레이 네트워크를 만들면 모든 매니저 노드가 그 네트워크에 접근할 수 있습니다.

새 서비스를 만들고 `--network` 플래그를 전달해 서비스를 오버레이 네트워크에 연결할 수 있습니다.

```console
$ docker service create \
  --replicas 3 \
  --network my-network \
  --name my-web \
  nginx
```

Swarm은 서비스를 실행하는 각 노드로 `my-network`를 확장합니다.

`--network-add` 플래그를 사용해 기존 서비스를 오버레이 네트워크에 연결할 수도 있습니다.

```console
$ docker service update --network-add my-network my-web
```

실행 중인 서비스를 네트워크에서 분리하려면 `--network-rm` 플래그를 사용합니다.

```console
$ docker service update --network-rm my-network my-web
```

오버레이 네트워킹과 서비스 검색에 대한 자세한 내용은 [오버레이 네트워크에 서비스 연결하기](networking.md)와 [Docker Swarm 모드 오버레이 네트워크 보안 모델](../network/drivers/overlay.md)을 참고하세요.

### 서비스에 시크릿 접근 권한 부여하기

Docker가 관리하는 시크릿에 접근할 수 있는 서비스를 만들려면 `--secret` 플래그를 사용합니다. 자세한 내용은 [Docker 서비스의 민감한 문자열(시크릿) 관리하기](secrets.md)를 참고하세요.

### 서비스의 격리 모드 사용자 지정하기

!!! important "Important"

    이 설정은 Windows 호스트에만 적용되며 Linux 호스트에서는 무시됩니다.

Docker를 사용하면 Swarm 서비스의 격리 모드를 지정할 수 있습니다. 격리 모드는 다음 중 하나일 수 있습니다.

- `default`: `daemon.json`의 `-exec-opt` 플래그나 `exec-opts` 배열로 구성한, Docker 호스트의 기본 격리 모드를 사용합니다. 데몬에 격리 기술을 지정하지 않으면 Windows Server에서는 `process`가 기본값이고, Windows 10에서는 `hyperv`가 기본값(이자 유일한 선택지)입니다.

- `process`: 서비스 태스크를 호스트에서 별도 프로세스로 실행합니다.

    !!! note "Note"

        `process` 격리 모드는 Windows Server에서만 지원됩니다. Windows 10은 `hyperv` 격리 모드만 지원합니다.

- `hyperv`: 서비스 태스크를 격리된 `hyperv` 태스크로 실행합니다. 오버헤드가 늘어나지만 더 강한 격리를 제공합니다.

새 서비스를 만들거나 업데이트할 때 `--isolation` 플래그를 사용해 격리 모드를 지정할 수 있습니다.

### 서비스 배치 제어하기

Swarm 서비스는 여러 노드에서 서비스의 규모와 배치를 제어하는 몇 가지 방법을 제공합니다.

- 서비스가 특정 수의 복제본을 실행해야 하는지, 아니면 모든 워커 노드에서 전역으로 실행되어야 하는지 지정할 수 있습니다. [복제 서비스 또는 전역 서비스](#replicated-or-global-services)를 참고하세요.

- 서비스의 [CPU 또는 메모리 요구 사항](#reserve-memory-or-cpus-for-a-service)을 구성할 수 있으며, 서비스는 이 요구 사항을 충족할 수 있는 노드에서만 실행됩니다.

- [배치 제약](#placement-constraints)을 사용하면 특정 (임의의) 메타데이터가 설정된 노드에서만 서비스가 실행되도록 구성하고, 적절한 노드가 없으면 배포가 실패하게 할 수 있습니다. 예를 들어 임의의 레이블 `pci_compliant`가 `true`로 설정된 노드에서만 서비스를 실행하도록 지정할 수 있습니다.

- [배치 선호도](#placement-preferences)를 사용하면 값의 범위가 있는 임의의 레이블을 각 노드에 적용하고, 알고리즘을 사용해 서비스의 태스크를 그 노드에 분산할 수 있습니다. 현재 지원되는 알고리즘은 태스크를 고르게 배치하려고 하는 `spread`뿐입니다. 예를 들어 각 노드에 1-10의 값을 갖는 `rack` 레이블을 지정한 다음 `rack`을 키로 하는 배치 선호도를 지정하면, 다른 배치 제약, 배치 선호도, 그 밖의 노드별 제한을 고려한 뒤 `rack` 레이블이 있는 모든 노드에 서비스 태스크가 최대한 고르게 배치됩니다.

    제약과 달리 배치 선호도는 최선을 다하는(best-effort) 방식이며, 선호도를 충족할 수 있는 노드가 없어도 서비스 배포가 실패하지 않습니다. 서비스에 배치 선호도를 지정하면 Swarm 매니저가 서비스 태스크를 실행할 노드를 결정할 때 그 선호도와 일치하는 노드의 순위가 더 높아집니다. 서비스의 고가용성 같은 다른 요인도 서비스 태스크를 실행하도록 스케줄링할 노드를 정하는 데 영향을 줍니다. 예를 들어 rack 레이블이 있는 노드가 N개 있고(그 밖의 노드도 있음) 서비스가 복제본 N+1개를 실행하도록 구성되어 있으면, 서비스가 아직 없는 노드가 있는 경우 그 노드에 `rack` 레이블이 있는지와 관계없이 +1은 그 노드에 스케줄링됩니다.

#### 복제 서비스 또는 전역 서비스

Swarm 모드에는 복제(replicated)와 전역(global)의 두 가지 서비스 유형이 있습니다. 복제 서비스의 경우 Swarm 매니저가 사용 가능한 노드에 스케줄링할 복제본 태스크 수를 지정합니다. 전역 서비스의 경우 스케줄러는 서비스의 [배치 제약](#placement-constraints)과 [자원 요구 사항](#reserve-memory-or-cpus-for-a-service)을 충족하는 사용 가능한 각 노드에 태스크를 하나씩 배치합니다.

`--mode` 플래그를 사용해 서비스 유형을 제어합니다. 모드를 지정하지 않으면 서비스의 기본값은 `replicated`입니다. 복제 서비스의 경우 `--replicas` 플래그를 사용해 시작하려는 복제본 태스크 수를 지정합니다. 예를 들어 복제본 태스크 3개로 된 복제 nginx 서비스를 시작하려면 다음을 실행합니다.

```console
$ docker service create \
  --name my_web \
  --replicas 3 \
  nginx
```

사용 가능한 각 노드에서 전역 서비스를 시작하려면 `docker service create`에 `--mode global`을 전달합니다. 새 노드를 사용할 수 있게 될 때마다 스케줄러는 새 노드에 전역 서비스의 태스크를 배치합니다. 예를 들어 Swarm의 모든 노드에서 alpine을 실행하는 서비스를 시작하려면 다음을 실행합니다.

```console
$ docker service create \
  --name myservice \
  --mode global \
  alpine top
```

서비스 제약을 사용하면 스케줄러가 노드에 서비스를 배포하기 전에 노드가 충족해야 하는 기준을 설정할 수 있습니다. 노드 속성과 메타데이터 또는 엔진 메타데이터를 기반으로 서비스에 제약을 적용할 수 있습니다. 제약에 대한 자세한 내용은 `docker service create` [CLI 레퍼런스](https://docs.docker.com/reference/cli/docker/service/create/)를 참고하세요.

#### 서비스를 위한 메모리 또는 CPU 예약하기

서비스를 위해 주어진 양의 메모리나 주어진 수의 CPU를 예약하려면 `--reserve-memory`나 `--reserve-cpu` 플래그를 사용합니다. 사용 가능한 노드 중 요구 사항을 충족할 수 있는 노드가 없으면(예: CPU 4개를 요청했는데 Swarm에 CPU가 4개인 노드가 없는 경우) 태스크를 실행할 적절한 노드를 사용할 수 있을 때까지 서비스는 대기 상태로 남습니다.

##### 메모리 부족 예외(OOME)

서비스가 Swarm 노드에서 사용할 수 있는 것보다 많은 메모리를 사용하려고 하면 메모리 부족 예외(Out Of Memory Exception, OOME)가 발생할 수 있으며, 커널 OOM killer가 컨테이너나 Docker 데몬을 종료할 수 있습니다. 이를 방지하려면 메모리가 충분한 호스트에서 애플리케이션이 실행되게 하고 [메모리 부족의 위험 이해하기](../containers/resource_constraints.md#understand-the-risks-of-running-out-of-memory)를 참고하세요.

Swarm 서비스에서는 자원 제약, 배치 선호도, 레이블을 사용해 서비스가 적절한 Swarm 노드에 배포되게 할 수 있습니다.

#### 배치 제약

배치 제약을 사용해 서비스를 할당할 수 있는 노드를 제어합니다. 다음 예에서 서비스는 [레이블](manage-nodes.md#add-or-remove-label-metadata) `region`이 `east`로 설정된 노드에서만 실행됩니다. 적절한 레이블이 지정된 노드를 사용할 수 없으면 태스크는 사용할 수 있게 될 때까지 `Pending`에서 대기합니다. `--constraint` 플래그는 동등 연산자(`==` 또는 `!=`)를 사용합니다. 복제 서비스의 경우 모든 서비스가 같은 노드에서 실행되거나, 각 노드가 복제본을 하나만 실행하거나, 일부 노드가 복제본을 전혀 실행하지 않을 수 있습니다. 전역 서비스의 경우 서비스는 배치 제약과 [자원 요구 사항](#reserve-memory-or-cpus-for-a-service)을 충족하는 모든 노드에서 실행됩니다.

```console
$ docker service create \
  --name my-nginx \
  --replicas 5 \
  --constraint node.labels.region==east \
  nginx
```

`compose.yaml` 파일에서 서비스 수준 키 `constraint`를 사용할 수도 있습니다.

배치 제약을 여러 개 지정하면 서비스는 모든 제약이 충족되는 노드에만 배포됩니다. 다음 예는 `region`이 `east`로 설정되어 있고 `type`이 `devel`로 설정되어 있지 않은 모든 노드에서 서비스가 실행되도록 제한합니다.

```console
$ docker service create \
  --name my-nginx \
  --mode global \
  --constraint node.labels.region==east \
  --constraint node.labels.type!=devel \
  nginx
```

배치 제약을 배치 선호도와 CPU/메모리 제약과 함께 사용할 수도 있습니다. 충족할 수 없는 설정을 사용하지 않도록 주의하세요.

제약에 대한 자세한 내용은 `docker service create` [CLI 레퍼런스](https://docs.docker.com/reference/cli/docker/service/create/)를 참고하세요.

#### 배치 선호도

[배치 제약](#placement-constraints)은 서비스를 실행할 수 있는 노드를 제한하지만, *배치 선호도*는 알고리즘 방식으로(현재는 고르게 분산하는 방식만) 적절한 노드에 태스크를 배치하려고 시도합니다. 예를 들어 각 노드에 `rack` 레이블을 할당하면, 값에 따라 `rack` 레이블이 있는 노드에 서비스를 고르게 분산하도록 배치 선호도를 설정할 수 있습니다. 이렇게 하면 랙 하나를 잃더라도 다른 랙의 노드에서 서비스가 계속 실행됩니다.

배치 선호도는 엄격하게 적용되지 않습니다. 선호도에 지정한 레이블이 있는 노드가 없으면 선호도가 설정되지 않은 것처럼 서비스가 배포됩니다.

!!! note "Note"

    전역 서비스에서는 배치 선호도가 무시됩니다.

다음 예는 `datacenter` 레이블의 값에 따라 노드에 배포를 분산하도록 선호도를 설정합니다. 일부 노드에는 `datacenter=us-east`가 있고 다른 노드에는 `datacenter=us-west`가 있으면 서비스는 두 노드 집합에 최대한 고르게 배포됩니다.

```console
$ docker service create \
  --replicas 9 \
  --name redis_2 \
  --placement-pref 'spread=node.labels.datacenter' \
  redis:7.4.0
```

!!! note "Note"

    분산에 사용하는 레이블이 없는 노드에도 여전히 태스크가 할당됩니다. 이런 노드는 하나의 그룹으로서 특정 레이블 값으로 식별되는 다른 그룹과 같은 비율로 태스크를 받습니다. 어떤 의미에서 레이블이 없는 것은 null 값이 붙은 레이블이 있는 것과 같습니다. 분산 선호도에 사용하는 레이블이 있는 노드에서만 서비스를 실행해야 한다면 선호도를 제약과 결합해야 합니다.

배치 선호도를 여러 개 지정할 수 있으며, 나타나는 순서대로 처리됩니다. 다음 예는 배치 선호도가 여러 개인 서비스를 설정합니다. 태스크는 (각 레이블이 나타내는 대로) 먼저 여러 데이터센터에 분산된 다음 랙에 분산됩니다.

```console
$ docker service create \
  --replicas 9 \
  --name redis_2 \
  --placement-pref 'spread=node.labels.datacenter' \
  --placement-pref 'spread=node.labels.rack' \
  redis:7.4.0
```

배치 선호도를 배치 제약이나 CPU/메모리 제약과 함께 사용할 수도 있습니다. 충족할 수 없는 설정을 사용하지 않도록 주의하세요.

이 다이어그램은 배치 선호도가 동작하는 방식을 보여 줍니다.

![배치 선호도의 동작 방식](../../../../docker/engine/swarm/images/placement_prefs.png.webp)

`docker service update`로 서비스를 업데이트할 때 `--placement-pref-add`는 기존의 모든 배치 선호도 뒤에 새 배치 선호도를 추가합니다. `--placement-pref-rm`은 인수와 일치하는 기존 배치 선호도를 제거합니다.

### 서비스의 업데이트 동작 구성하기

서비스를 만들 때 `docker service update`를 실행하면 Swarm이 서비스에 변경 사항을 어떻게 적용할지에 대한 롤링 업데이트 동작을 지정할 수 있습니다. 업데이트의 일부로 `docker service update`에 이 플래그를 인수로 지정할 수도 있습니다.

`--update-delay` 플래그는 서비스 태스크 또는 태스크 집합의 업데이트 사이에 두는 시간 지연을 구성합니다. 시간 `T`는 초 수 `Ts`, 분 수 `Tm`, 시간 수 `Th`를 조합해 나타낼 수 있습니다. 따라서 `10m30s`는 10분 30초의 지연을 나타냅니다.

기본적으로 스케줄러는 한 번에 태스크 1개를 업데이트합니다. `--update-parallelism` 플래그를 전달해 스케줄러가 동시에 업데이트하는 최대 서비스 태스크 수를 구성할 수 있습니다.

개별 태스크의 업데이트가 `RUNNING` 상태를 반환하면 스케줄러는 모든 태스크가 업데이트될 때까지 다른 태스크로 넘어가며 업데이트를 계속합니다. 업데이트 중 언제든 태스크가 `FAILED`를 반환하면 스케줄러는 업데이트를 일시 중지합니다. `docker service create`나 `docker service update`의 `--update-failure-action` 플래그를 사용해 이 동작을 제어할 수 있습니다.

아래 예시 서비스에서 스케줄러는 한 번에 최대 2개의 복제본에 업데이트를 적용합니다. 업데이트된 태스크가 `RUNNING`이나 `FAILED`를 반환하면 스케줄러는 업데이트할 다음 태스크를 중지하기 전에 10초 동안 기다립니다.

```console
$ docker service create \
  --replicas 10 \
  --name my_web \
  --update-delay 10s \
  --update-parallelism 2 \
  --update-failure-action continue \
  alpine
```

`--update-max-failure-ratio` 플래그는 업데이트 전체가 실패한 것으로 간주되기 전까지 업데이트 중에 실패할 수 있는 태스크의 비율을 제어합니다. 예를 들어 `--update-max-failure-ratio 0.1 --update-failure-action pause`를 사용하면 업데이트 중인 태스크의 10%가 실패한 뒤 업데이트가 일시 중지됩니다.

태스크가 시작되지 않거나 `--update-monitor` 플래그로 지정한 모니터링 기간 안에 실행을 멈추면 개별 태스크 업데이트가 실패한 것으로 간주됩니다. `--update-monitor`의 기본값은 30초입니다. 즉 태스크가 시작된 후 처음 30초 안에 실패하면 서비스 업데이트 실패 임계값에 포함되고, 그 이후의 실패는 포함되지 않습니다.

### 서비스의 이전 버전으로 롤백하기

업데이트된 버전의 서비스가 예상대로 동작하지 않으면 `docker service update`의 `--rollback` 플래그를 사용해 서비스의 이전 버전으로 수동으로 롤백할 수 있습니다. 이렇게 하면 서비스가 가장 최근의 `docker service update` 명령을 실행하기 전의 구성으로 되돌아갑니다.

다른 옵션을 `--rollback`과 결합할 수 있습니다. 예를 들어 `--update-delay 0s`를 사용하면 태스크 사이의 지연 없이 롤백을 실행합니다.

```console
$ docker service update \
  --rollback \
  --update-delay 0s
  my_web
```

서비스 업데이트가 배포에 실패하면 자동으로 롤백하도록 서비스를 구성할 수 있습니다. [업데이트가 실패하면 자동으로 롤백하기](#automatically-roll-back-if-an-update-fails)를 참고하세요.

수동 롤백은 서버 측에서 처리되므로 수동으로 시작한 롤백도 새 롤백 매개변수를 따릅니다. `--rollback`은 `docker service update`의 다른 플래그와 함께 사용할 수 없다는 점에 유의하세요.

### 업데이트가 실패하면 자동으로 롤백하기

서비스 업데이트로 인해 재배포가 실패하면 서비스가 이전 구성으로 자동 롤백되도록 서비스를 구성할 수 있습니다. 이는 서비스 가용성을 보호하는 데 도움이 됩니다. 서비스를 만들거나 업데이트할 때 다음 플래그를 하나 이상 설정할 수 있습니다. 값을 설정하지 않으면 기본값이 사용됩니다.

| 플래그                         | 기본값  | 설명 |
|:-------------------------------|:--------|:-----|
| `--rollback-delay`             | `0s`    | 태스크를 롤백한 뒤 다음 태스크를 롤백하기 전에 기다리는 시간입니다. 값이 `0`이면 첫 번째로 롤백된 태스크가 배포된 직후 두 번째 태스크를 롤백합니다. |
| `--rollback-failure-action`    | `pause` | 태스크 롤백이 실패했을 때 다른 태스크의 롤백 시도를 일시 중지(`pause`)할지 계속(`continue`)할지 지정합니다. |
| `--rollback-max-failure-ratio` | `0`     | 롤백 중에 허용할 실패율로, 0과 1 사이의 부동 소수점 숫자로 지정합니다. 예를 들어 태스크가 5개일 때 실패율 `.2`는 태스크 하나의 롤백 실패를 허용합니다. 값이 `0`이면 실패를 허용하지 않고, `1`이면 실패 수에 관계없이 허용합니다. |
| `--rollback-monitor`           | `5s`    | 각 태스크를 롤백한 후 실패 여부를 모니터링하는 시간입니다. 이 시간이 지나기 전에 태스크가 중지되면 롤백이 실패한 것으로 간주됩니다. |
| `--rollback-parallelism`       | `1`     | 병렬로 롤백할 최대 태스크 수입니다. 기본적으로 한 번에 태스크 하나를 롤백합니다. 값이 `0`이면 모든 태스크를 병렬로 롤백합니다. |

다음 예는 `docker service update`가 배포에 실패하면 자동으로 롤백하도록 `redis` 서비스를 구성합니다. 태스크 두 개를 병렬로 롤백할 수 있습니다. 태스크가 종료되지 않는지 확인하기 위해 롤백 후 20초 동안 모니터링하며, 최대 20%의 실패율을 허용합니다. `--rollback-delay`와 `--rollback-failure-action`에는 기본값을 사용합니다.

```console
$ docker service create --name=my_redis \
                        --replicas=5 \
                        --rollback-parallelism=2 \
                        --rollback-monitor=20s \
                        --rollback-max-failure-ratio=.2 \
                        redis:latest
```

### 서비스에 볼륨 또는 바인드 마운트 접근 권한 부여하기

최상의 성능과 이식성을 위해 중요한 데이터를 컨테이너의 쓰기 가능한 레이어에 직접 쓰지 않아야 합니다. 대신 데이터 볼륨이나 바인드 마운트를 사용해야 합니다. 이 원칙은 서비스에도 적용됩니다.

Swarm의 서비스에는 `volume` 마운트와 `bind` 마운트의 두 가지 유형의 마운트를 만들 수 있습니다. 어떤 유형의 마운트를 사용하든 서비스를 만들 때는 `--mount` 플래그를, 기존 서비스를 업데이트할 때는 `--mount-add`나 `--mount-rm` 플래그를 사용해 구성합니다. 유형을 지정하지 않으면 기본값은 데이터 볼륨입니다.

#### 데이터 볼륨

데이터 볼륨은 컨테이너와 독립적으로 존재하는 스토리지입니다. Swarm 서비스에서 데이터 볼륨의 수명 주기는 컨테이너에서와 비슷합니다. 볼륨은 태스크와 서비스보다 오래 유지되므로 별도로 제거를 관리해야 합니다. 볼륨은 서비스를 배포하기 전에 만들 수 있습니다. 태스크가 특정 호스트에 스케줄링될 때 그 호스트에 볼륨이 없으면 서비스의 볼륨 사양에 따라 자동으로 만들어집니다.

서비스에서 기존 데이터 볼륨을 사용하려면 `--mount` 플래그를 사용합니다.

```console
$ docker service create \
  --mount src=<VOLUME-NAME>,dst=<CONTAINER-PATH> \
  --name myservice \
  <IMAGE>
```

태스크가 특정 호스트에 스케줄링될 때 `<VOLUME-NAME>`이라는 이름의 볼륨이 없으면 새로 만들어집니다. 기본 볼륨 드라이버는 `local`입니다. 이 요청 시 생성 패턴에 다른 볼륨 드라이버를 사용하려면 `--mount` 플래그로 드라이버와 옵션을 지정합니다.

```console
$ docker service create \
  --mount type=volume,src=<VOLUME-NAME>,dst=<CONTAINER-PATH>,volume-driver=<DRIVER>,volume-opt=<KEY0>=<VALUE0>,volume-opt=<KEY1>=<VALUE1>
  --name myservice \
  <IMAGE>
```

데이터 볼륨을 만드는 방법과 볼륨 드라이버 사용에 대한 자세한 내용은 [볼륨 사용하기](../storage/volumes.md)를 참고하세요.

#### 바인드 마운트

바인드 마운트는 스케줄러가 태스크의 컨테이너를 배포하는 호스트의 파일 시스템 경로입니다. Docker는 그 경로를 컨테이너에 마운트합니다. Swarm이 태스크의 컨테이너를 초기화하기 전에 파일 시스템 경로가 존재해야 합니다.

다음 예는 바인드 마운트 구문을 보여 줍니다.

- 읽기-쓰기 바인드를 마운트하려면 다음과 같이 합니다.

    ```console
    $ docker service create \
      --mount type=bind,src=<HOST-PATH>,dst=<CONTAINER-PATH> \
      --name myservice \
      <IMAGE>
    ```

- 읽기 전용 바인드를 마운트하려면 다음과 같이 합니다.

    ```console
    $ docker service create \
      --mount type=bind,src=<HOST-PATH>,dst=<CONTAINER-PATH>,readonly \
      --name myservice \
      <IMAGE>
    ```

!!! important "Important"

    바인드 마운트는 유용할 수 있지만 문제를 일으킬 수도 있습니다. 대부분의 경우 호스트의 경로를 마운트할 필요가 없도록 애플리케이션을 설계하는 것이 좋습니다. 주요 위험은 다음과 같습니다.

    - 호스트 경로를 서비스의 컨테이너에 바인드 마운트하면 그 경로는 모든 Swarm 노드에 존재해야 합니다. Docker Swarm 모드 스케줄러는 자원 가용성 요구 사항을 충족하고 지정한 모든 제약과 배치 선호도를 만족하는 모든 머신에 컨테이너를 스케줄링할 수 있습니다.

    - 실행 중인 서비스 컨테이너가 비정상 상태가 되거나 도달할 수 없게 되면 Docker Swarm 모드 스케줄러가 언제든지 컨테이너를 다시 스케줄링할 수 있습니다.

    - 호스트 바인드 마운트는 이식성이 없습니다. 바인드 마운트를 사용하면 애플리케이션이 개발 환경에서 프로덕션 환경과 같은 방식으로 실행된다고 보장할 수 없습니다.

### 템플릿을 사용해 서비스 만들기

Go의 [text/template](https://golang.org/pkg/text/template/) 패키지가 제공하는 구문을 사용해 `service create`의 일부 플래그에 템플릿을 사용할 수 있습니다.

다음 플래그가 지원됩니다.

- `--hostname`
- `--mount`
- `--env`

Go 템플릿에 유효한 자리표시자는 다음과 같습니다.

| 자리표시자        | 설명           |
|:------------------|:---------------|
| `.Service.ID`     | 서비스 ID      |
| `.Service.Name`   | 서비스 이름    |
| `.Service.Labels` | 서비스 레이블  |
| `.Node.ID`        | 노드 ID        |
| `.Node.Hostname`  | 노드 호스트 이름 |
| `.Task.Name`      | 태스크 이름    |
| `.Task.Slot`      | 태스크 슬롯    |

#### 템플릿 예

이 예는 서비스 이름과 컨테이너가 실행 중인 노드의 ID를 기반으로, 만들어지는 컨테이너의 템플릿을 설정합니다.

```console
$ docker service create --name hosttempl \
                        --hostname="{{.Node.ID}}-{{.Service.Name}}"\
                         busybox top
```

템플릿을 사용한 결과를 보려면 `docker service ps`와 `docker inspect` 명령을 사용합니다.

```console
$ docker service ps va8ew30grofhjoychbr6iot8c

ID            NAME         IMAGE                                                                                   NODE          DESIRED STATE  CURRENT STATE               ERROR  PORTS
wo41w8hg8qan  hosttempl.1  busybox:latest@sha256:29f5d56d12684887bdfa50dcd29fc31eea4aaf4ad3bec43daf19026a7ce69912  2e7a8a9c4da2  Running        Running about a minute ago
```

```console
$ docker inspect --format="{{.Config.Hostname}}" hosttempl.1.wo41w8hg8qanxwjwsg4kxpprj
```

## 더 알아보기

* [Swarm 관리 가이드](admin_guide.md)
* [Docker Engine 명령줄 레퍼런스](https://docs.docker.com/reference/cli/docker/)
* [Swarm 모드 튜토리얼](swarm-tutorial/index.md)
