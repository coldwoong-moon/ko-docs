<!-- 원문: https://docs.docker.com/engine/security/trust/trust_delegation/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 콘텐츠 신뢰의 위임

Docker 콘텐츠 신뢰(DCT)의 위임을 사용하면 누가 이미지 태그에 서명할 수 있고 누가 서명할 수 없는지 제어할 수 있습니다. 위임에는 개인 위임 키와 공개 위임 키의 쌍이 있습니다. a) 여러 사용자가 위임에 속할 수 있게 하고 b) 키 교체를 지원하기 위해, 위임에는 여러 키 쌍과 기여자가 포함될 수 있습니다.

Docker 콘텐츠 신뢰에서 가장 중요한 위임은 `targets/releases`입니다. 이 위임은 신뢰할 수 있는 이미지 태그의 표준 출처로 간주되며, 기여자의 키가 이 위임 아래에 없으면 기여자는 태그에 서명할 수 없습니다.

다행히 `$ docker trust` 명령을 사용하면 저장소 초기화, 저장소 키 관리, 그리고 `docker trust signer add`를 통해 협업자의 키를 `targets/releases` 위임에 추가하는 작업이 자동으로 수행됩니다.

## Docker 클라이언트 구성하기

기본적으로 `$ docker trust` 명령은 notary 서버 URL이 이미지 태그에 지정된 레지스트리 URL과 같을 것으로 예상합니다(`$ docker push`와 비슷한 논리를 따릅니다). Docker Hub나 DTR을 사용하는 경우 notary 서버 URL은 레지스트리 URL과 같습니다. 그러나 자체 호스팅 환경이나 서드 파티 레지스트리의 경우에는 notary 서버의 다른 URL을 지정해야 합니다. 방법은 다음과 같습니다.

```console
$ export DOCKER_CONTENT_TRUST_SERVER=https://<URL>:<PORT>
```

자체 호스팅 환경에서 이 변수를 내보내지 않으면 다음과 같은 오류가 표시될 수 있습니다.

```console
$ docker trust signer add --key cert.pem jeff registry.example.com/admin/demo
Adding signer "jeff" to registry.example.com/admin/demo...
<...>
Error: trust data missing for remote repository registry.example.com/admin/demo or remote repository not found: timestamp key trust data unavailable.  Has a notary repository been initialized?

$ docker trust inspect registry.example.com/admin/demo --pretty
WARN[0000] Error while downloading remote metadata, using cached timestamp - this might not be the latest version available remotely
<...>
```

notary 서버의 인증을 활성화했거나 DTR을 사용하는 경우, notary 서버로 데이터를 푸시하려면 먼저 로그인해야 합니다.

```console
$ docker login registry.example.com/user/repo
Username: admin
Password:

Login Succeeded

$ docker trust signer add --key cert.pem jeff registry.example.com/user/repo
Adding signer "jeff" to registry.example.com/user/repo...
Initializing signed repository for registry.example.com/user/repo...
Successfully initialized "registry.example.com/user/repo"
Successfully added signer: jeff to registry.example.com/user/repo
```

로그인하지 않으면 다음과 같이 표시됩니다.

```console
$ docker trust signer add --key cert.pem jeff registry.example.com/user/repo
Adding signer "jeff" to registry.example.com/user/repo...
Initializing signed repository for registry.example.com/user/repo...
you are not authorized to perform this operation: server returned 401.

Failed to add signer to: registry.example.com/user/repo
```

## Notary 클라이언트 구성하기

DCT의 일부 고급 기능에는 Notary CLI가 필요합니다. Notary CLI를 설치하고 구성하는 방법은 다음과 같습니다.

1. [클라이언트](https://github.com/theupdateframework/notary/releases)를 내려받고 경로에서 사용할 수 있는지 확인합니다.

2. 다음 내용으로 `~/.notary/config.json`에 구성 파일을 만듭니다.

```json
{
  "trust_dir" : "~/.docker/trust",
  "remote_server": {
    "url": "https://registry.example.com",
    "root_ca": "../.docker/ca.pem"
  }
}
```

새로 만든 구성 파일에는 로컬 Docker 신뢰 데이터의 위치와 notary 서버 URL에 대한 정보가 들어 있습니다.

Docker 콘텐츠 신뢰 사용 사례 외에 notary를 사용하는 방법에 대한 자세한 내용은 [Notary CLI 문서](https://github.com/theupdateframework/notary/blob/master/docs/command_reference.md)를 참고하세요.

## 위임 키 만들기

첫 번째 기여자를 추가하려면 먼저 위임 키 쌍이 있어야 합니다. 이 키는 `$ docker trust`를 사용해 로컬에서 생성하거나 인증 기관에서 생성할 수 있습니다.

### Docker Trust를 사용해 키 생성하기

Docker trust에는 위임 키 쌍을 위한 내장 생성기인 `$ docker trust generate <name>`이 있습니다. 이 명령을 실행하면 위임 개인 키가 로컬 Docker 신뢰 저장소에 자동으로 로드됩니다.

```console
$ docker trust key generate jeff

Generating key for jeff...
Enter passphrase for new jeff key with ID 9deed25: 
Repeat passphrase for new jeff key with ID 9deed25: 
Successfully generated and loaded private key. Corresponding public key available: /home/ubuntu/Documents/mytrustdir/jeff.pub
```

### 수동으로 키 생성하기

개인 키(RSA 또는 ECDSA)와 공개 키가 들어 있는 X.509 인증서를 수동으로 생성해야 한다면, 로컬 또는 회사 전체의 인증 기관과 함께 openssl이나 cfssl 같은 로컬 도구를 사용할 수 있습니다.

다음은 2048비트 RSA 키 부분을 생성하는 방법의 예입니다(모든 RSA 키는 2048비트 이상이어야 합니다).

```console
$ openssl genrsa -out delegation.key 2048

Generating RSA private key, 2048 bit long modulus
....................................................+++
............+++
e is 65537 (0x10001)
```

`delegation.key`는 태그에 서명하는 데 사용되므로 비공개로 유지해야 합니다.

그런 다음 기여자는 공개 키가 들어 있는 x509 인증서를 생성해야 하며, 여러분이 기여자에게서 받아야 하는 것이 바로 이 인증서입니다. CSR(인증서 서명 요청)을 생성하는 명령은 다음과 같습니다.

```console
$ openssl req -new -sha256 -key delegation.key -out delegation.csr
```

그런 다음 인증서 서명을 맡길 신뢰할 수 있는 CA에 이를 보내거나, 인증서에 자체 서명할 수 있습니다(이 예에서는 1년 동안 유효한 인증서를 만듭니다).

```console
$ openssl x509 -req -sha256 -days 365 -in delegation.csr -signkey delegation.key -out delegation.crt
```

그런 다음 자체 서명했든 CA가 서명했든 `delegation.crt`를 여러분에게 전달해야 합니다.

마지막으로 개인 키를 로컬 Docker 신뢰 저장소에 추가해야 합니다.

```console
$ docker trust key load delegation.key --name jeff

Loading key from "delegation.key"...
Enter passphrase for new jeff key with ID 8ae710e: 
Repeat passphrase for new jeff key with ID 8ae710e: 
Successfully imported key from delegation.key
```

### 로컬 위임 키 보기

로컬 Docker 신뢰 저장소로 가져온 키를 나열하려면 Notary CLI를 사용할 수 있습니다.

```console
$ notary key list

ROLE       GUN                          KEY ID                                                              LOCATION
----       ---                          ------                                                              --------
root                                    f6c6a4b00fefd8751f86194c7d87a3bede444540eb3378c4a11ce10852ab1f96    /home/ubuntu/.docker/trust/private
jeff                                    9deed251daa1aa6f9d5f9b752847647cf8d705da0763aa5467650d0987ed5306    /home/ubuntu/.docker/trust/private
```

## Notary 서버에서 위임 관리하기

`$ docker trust`를 사용해 Notary 서버에 첫 번째 위임을 추가하면 저장소의 신뢰 데이터가 자동으로 초기화됩니다. 여기에는 notary 대상 키와 스냅숏 키를 만들고, notary 서버가 관리하도록 스냅숏 키를 교체하는 작업이 포함됩니다. 이 키에 대한 자세한 내용은 [콘텐츠 신뢰 키 관리하기](trust_key_mng.md)에서 확인할 수 있습니다.

저장소를 초기화할 때는 로컬 Notary 표준 루트 키의 키와 암호 문구가 필요합니다. 이전에 저장소를 초기화한 적이 없어 Notary 루트 키가 없다면 `$ docker trust`가 자동으로 만들어 줍니다.

!!! important "Important"

    [Notary 표준 루트 키](trust_key_mng.md)를 반드시 보호하고 백업하세요.

### 저장소 초기화하기

첫 번째 키를 위임에 업로드하면서 동시에 저장소를 초기화하려면 `$ docker trust signer add` 명령을 사용할 수 있습니다. 이 명령은 기여자의 공개 키를 `targets/releases` 위임에 추가하고, 두 번째 `targets/<name>` 위임을 만듭니다.

DCT에서 두 번째 위임의 이름(아래 예에서는 `jeff`)은 키의 소유자를 파악하는 데 도움이 되도록 하기 위한 것입니다. Notary의 고급 사용 사례에서는 계층 구조를 위해 추가 위임을 사용합니다.

```console
$ docker trust signer add --key cert.pem jeff registry.example.com/admin/demo

Adding signer "jeff" to registry.example.com/admin/demo...
Initializing signed repository for registry.example.com/admin/demo...
Enter passphrase for root key with ID f6c6a4b: 
Enter passphrase for new repository key with ID b0014f8: 
Repeat passphrase for new repository key with ID b0014f8: 
Successfully initialized "registry.example.com/admin/demo"
Successfully added signer: jeff to registry.example.com/admin/demo
```

`$ docker trust inspect` 명령을 사용하면 각 저장소에 대해 Notary 서버에 푸시된 키를 볼 수 있습니다.

```console
$ docker trust inspect --pretty registry.example.com/admin/demo

No signatures for registry.example.com/admin/demo


List of signers and their keys for registry.example.com/admin/demo

SIGNER              KEYS
jeff                1091060d7bfd

Administrative keys for registry.example.com/admin/demo

  Repository Key:	b0014f8e4863df2d028095b74efcb05d872c3591de0af06652944e310d96598d
  Root Key:	64d147e59e44870311dd2d80b9f7840039115ef3dfa5008127d769a5f657a5d7
```

Notary CLI를 사용해 위임과 키를 나열할 수도 있습니다. 여기에서 키가 `targets/releases`와 `targets/jeff`에 연결된 것을 명확히 볼 수 있습니다.

```console
$ notary delegation list registry.example.com/admin/demo

ROLE                PATHS             KEY IDS                                                             THRESHOLD
----                -----             -------                                                             ---------
targets/jeff        "" <all paths>    1091060d7bfd938dfa5be703fa057974f9322a4faef6f580334f3d6df44c02d1    1
                                          
targets/releases    "" <all paths>    1091060d7bfd938dfa5be703fa057974f9322a4faef6f580334f3d6df44c02d1    1 
```

### 서명자 추가하기

Docker Trust를 사용하면 저장소마다 여러 위임을 구성해 위임의 수명 주기를 관리할 수 있습니다. `$ docker trust`로 위임을 추가하면 협업자의 키가 이번에도 `targets/release` 역할에 추가됩니다.

> 저장소 키의 암호 문구가 필요합니다. 이 암호 문구는 저장소를 처음 초기화할 때 구성했을 것입니다.

```console
$ docker trust signer add --key ben.pub ben registry.example.com/admin/demo

Adding signer "ben" to registry.example.com/admin/demo...
Enter passphrase for repository key with ID b0014f8: 
Successfully added signer: ben to registry.example.com/admin/demo
```

이제 위임(Signer)이 2개 있는지 확인합니다.

```console
$ docker trust inspect --pretty registry.example.com/admin/demo

No signatures for registry.example.com/admin/demo

List of signers and their keys for registry.example.com/admin/demo

SIGNER              KEYS
ben                 afa404703b25
jeff                1091060d7bfd

Administrative keys for registry.example.com/admin/demo

  Repository Key:	b0014f8e4863df2d028095b74efcb05d872c3591de0af06652944e310d96598d
  Root Key:	64d147e59e44870311dd2d80b9f7840039115ef3dfa5008127d769a5f657a5d7
```

### 기존 위임에 키 추가하기

키 교체와 키 만료 또는 폐기 같은 작업을 지원하기 위해 위임마다 여러 기여자 키를 게시할 수 있습니다. 여기서 유일한 전제 조건은 같은 위임 이름(이 경우 `jeff`)을 사용하는 것입니다. Docker trust가 이 새 키를 `targets/releases`에 추가하는 작업을 자동으로 처리합니다.

!!! note "Note"

    저장소 키의 암호 문구가 필요합니다. 이 암호 문구는 저장소를 처음 초기화할 때 구성했을 것입니다.

```console
$ docker trust signer add --key cert2.pem jeff registry.example.com/admin/demo

Adding signer "jeff" to registry.example.com/admin/demo...
Enter passphrase for repository key with ID b0014f8: 
Successfully added signer: jeff to registry.example.com/admin/demo
```

이제 위임(Signer)에 여러 키 ID가 있는지 확인합니다.

```console
$ docker trust inspect --pretty registry.example.com/admin/demo

No signatures for registry.example.com/admin/demo


List of signers and their keys for registry.example.com/admin/demo

SIGNER              KEYS
jeff                1091060d7bfd, 5570b88df073

Administrative keys for registry.example.com/admin/demo

  Repository Key:	b0014f8e4863df2d028095b74efcb05d872c3591de0af06652944e310d96598d
  Root Key:	64d147e59e44870311dd2d80b9f7840039115ef3dfa5008127d769a5f657a5d7
```

### 위임 제거하기

`targets/releases` 역할에 연결된 기여자 키를 포함해 위임을 제거해야 하는 경우 `$ docker trust signer remove` 명령을 사용할 수 있습니다.

!!! note "Note"

    제거된 위임이 서명한 태그는 활성 위임이 다시 서명해야 합니다.

```console
$ docker trust signer remove ben registry.example.com/admin/demo
Removing signer "ben" from registry.example.com/admin/demo...
Enter passphrase for repository key with ID b0014f8: 
Successfully removed ben from registry.example.com/admin/demo
```

#### 문제 해결

1. `targets/releases`에 사용할 수 있는 키가 없다는 오류가 표시되면, 이미지에 다시 서명하기 전에 `docker trust signer add`를 사용해 위임을 추가해야 합니다.

    ```text
    WARN[0000] role targets/releases has fewer keys than its threshold of 1; it will not be usable until keys are added to it
    ```

2. 이미 위임을 추가했는데 `targets/releases`에 유효한 서명이 없다는 오류 메시지가 표시되면, Notary CLI로 `targets/releases` 위임 파일에 다시 서명해야 합니다.

    ```text
    WARN[0000] Error getting targets/releases: valid signatures did not meet threshold for targets/releases 
    ```

    위임 파일에 다시 서명하려면 `$ notary witness` 명령을 사용합니다.

    ```console
    $ notary witness registry.example.com/admin/demo targets/releases --publish
    ```

    `notary witness` 명령에 대한 자세한 내용은 [Notary 클라이언트 고급 사용 안내](https://github.com/theupdateframework/notary/blob/master/docs/advanced_usage.md#recovering-a-delegation)를 참고하세요.

### 위임에서 기여자의 키 제거하기

위임의 키를 교체하는 과정에서 위임은 유지하면서 개별 키를 제거하고 싶을 수 있습니다. 이 작업은 Notary CLI로 할 수 있습니다.

`targets/releases` 역할과 해당 서명자 전용 역할인 `targets/<name>` 모두에서 키를 제거해야 한다는 점을 기억하세요.

1. Notary 서버에서 키 ID를 가져와야 합니다.

    ```console
    $ notary delegation list registry.example.com/admin/demo

    ROLE                PATHS             KEY IDS                                                             THRESHOLD
    ----                -----             -------                                                             ---------
    targets/jeff        "" <all paths>    8fb597cbaf196f0781628b2f52bff6b3912e4e8075720378fda60d17232bbcf9    1
                                          1091060d7bfd938dfa5be703fa057974f9322a4faef6f580334f3d6df44c02d1    
    targets/releases    "" <all paths>    8fb597cbaf196f0781628b2f52bff6b3912e4e8075720378fda60d17232bbcf9    1
                                          1091060d7bfd938dfa5be703fa057974f9322a4faef6f580334f3d6df44c02d1    
    ```

2. `targets/releases` 위임에서 제거합니다.

    ```console
    $ notary delegation remove registry.example.com/admin/demo targets/releases 1091060d7bfd938dfa5be703fa057974f9322a4faef6f580334f3d6df44c02d1 --publish

    Auto-publishing changes to registry.example.com/admin/demo
    Enter username: admin
    Enter password: 
    Enter passphrase for targets key with ID b0014f8: 
    Successfully published changes for repository registry.example.com/admin/demo
    ```

3. `targets/<name>` 위임에서 제거합니다.

    ```console
    $ notary delegation remove registry.example.com/admin/demo targets/jeff 1091060d7bfd938dfa5be703fa057974f9322a4faef6f580334f3d6df44c02d1 --publish

    Removal of delegation role targets/jeff with keys [5570b88df0736c468493247a07e235e35cf3641270c944d0e9e8899922fc6f99], to repository "registry.example.com/admin/demo" staged for next publish.

    Auto-publishing changes to registry.example.com/admin/demo
    Enter username: admin    
    Enter password: 
    Enter passphrase for targets key with ID b0014f8: 
    Successfully published changes for repository registry.example.com/admin/demo
    ```

4. 남은 위임 목록을 확인합니다.

    ```console
    $ notary delegation list registry.example.com/admin/demo

    ROLE                PATHS             KEY IDS                                                             THRESHOLD
    ----                -----             -------                                                             ---------
    targets/jeff        "" <all paths>    8fb597cbaf196f0781628b2f52bff6b3912e4e8075720378fda60d17232bbcf9    1    
    targets/releases    "" <all paths>    8fb597cbaf196f0781628b2f52bff6b3912e4e8075720378fda60d17232bbcf9    1    
    ```

### 로컬 위임 개인 키 제거하기

위임 키를 교체하는 과정에서 로컬 Docker 신뢰 저장소의 로컬 위임 키를 제거해야 할 수 있습니다. 이 작업은 Notary CLI의 `$ notary key remove` 명령으로 수행합니다.

1. 로컬 Docker 신뢰 저장소에서 키 ID를 가져와야 합니다.

    ```console
    $ notary key list

    ROLE       GUN                          KEY ID                                                              LOCATION
    ----       ---                          ------                                                              --------
    root                                    f6c6a4b00fefd8751f86194c7d87a3bede444540eb3378c4a11ce10852ab1f96    /home/ubuntu/.docker/trust/private
    admin                                   8fb597cbaf196f0781628b2f52bff6b3912e4e8075720378fda60d17232bbcf9    /home/ubuntu/.docker/trust/private
    jeff                                    1091060d7bfd938dfa5be703fa057974f9322a4faef6f580334f3d6df44c02d1    /home/ubuntu/.docker/trust/private
    targets    ...example.com/admin/demo    c819f2eda8fba2810ec6a7f95f051c90276c87fddfc3039058856fad061c009d    /home/ubuntu/.docker/trust/private
    ```

2. 로컬 Docker 신뢰 저장소에서 키를 제거합니다.

    ```console
    $ notary key remove 1091060d7bfd938dfa5be703fa057974f9322a4faef6f580334f3d6df44c02d1

    Are you sure you want to remove 1091060d7bfd938dfa5be703fa057974f9322a4faef6f580334f3d6df44c02d1 (role jeff) from /home/ubuntu/.docker/trust/private?  (yes/no)  y

    Deleted 1091060d7bfd938dfa5be703fa057974f9322a4faef6f580334f3d6df44c02d1 (role jeff) from /home/ubuntu/.docker/trust/private.
    ```

## 저장소에서 모든 신뢰 데이터 제거하기

Notary CLI를 사용해 저장소 키, 대상 키, 스냅숏 키, 모든 위임 키를 포함한 모든 신뢰 데이터를 저장소에서 제거할 수 있습니다.

컨테이너 레지스트리에서 특정 저장소를 삭제하려면 먼저 이 작업이 필요한 경우가 많습니다.

```console
$ notary delete registry.example.com/admin/demo --remote

Deleting trust data for repository registry.example.com/admin/demo
Enter username: admin
Enter password: 
Successfully deleted local and remote trust data for repository registry.example.com/admin/demo

$ docker trust inspect --pretty registry.example.com/admin/demo

No signatures or cannot access registry.example.com/admin/demo
```

## 관련 정보

* [Docker의 콘텐츠 신뢰](index.md)
* [콘텐츠 신뢰 키 관리하기](trust_key_mng.md)
* [콘텐츠 신뢰를 사용한 자동화](trust_automation.md)
* [콘텐츠 신뢰 샌드박스에서 실습하기](trust_sandbox.md)
