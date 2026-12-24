<!-- 원문: https://docs.docker.com/engine/swarm/swarm_manager_locking/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 암호화 키를 보호하기 위해 Swarm 잠그기

Swarm 매니저가 사용하는 Raft 로그는 기본적으로 디스크에서 암호화됩니다. 이 저장 시 암호화는 암호화된 Raft 로그에 접근한 공격자로부터 서비스의 구성과 데이터를 보호합니다. 이 기능을 도입한 이유 중 하나는 [Docker 시크릿](secrets.md) 기능을 지원하기 위해서였습니다.

Docker가 다시 시작되면 Swarm 노드 사이의 통신을 암호화하는 데 사용하는 TLS 키와 디스크의 Raft 로그를 암호화하고 복호화하는 데 사용하는 키가 각 매니저 노드의 메모리에 로드됩니다. Docker는 사용자가 이 키의 소유권을 갖고 매니저를 수동으로 잠금 해제하도록 요구할 수 있게 함으로써, 상호 TLS 암호화 키와 저장된 Raft 로그를 암호화하고 복호화하는 키를 보호할 수 있습니다. 이 기능을 자동 잠금(autolock)이라고 합니다.

Docker가 다시 시작되면 먼저 Swarm을 잠글 때 Docker가 생성한 키 암호화 키를 사용해 [Swarm의 잠금을 해제](#unlock-a-swarm)해야 합니다. 이 키 암호화 키는 언제든지 교체할 수 있습니다.

!!! note "Note"

    새 노드가 Swarm에 참가할 때는 상호 TLS를 통해 키가 전파되므로 Swarm의 잠금을 해제할 필요가 없습니다.

## 자동 잠금을 활성화해 Swarm 초기화하기

새 Swarm을 초기화할 때 `--autolock` 플래그를 사용하면 Docker가 다시 시작될 때 Swarm 매니저 노드의 자동 잠금을 활성화할 수 있습니다.

```console
$ docker swarm init --autolock

Swarm initialized: current node (k1q27tfyx9rncpixhk69sa61v) is now a manager.

To add a worker to this swarm, run the following command:

    docker swarm join \
    --token SWMTKN-1-0j52ln6hxjpxk2wgk917abcnxywj3xed0y8vi1e5m9t3uttrtu-7bnxvvlz2mrcpfonjuztmtts9 \
    172.31.46.109:2377

To add a manager to this swarm, run 'docker swarm join-token manager' and follow the instructions.

To unlock a swarm manager after it restarts, run the `docker swarm unlock`
command and provide the following key:

    SWMKEY-1-WuYH/IX284+lRcXuoVf38viIDK3HJEKY13MIHX+tTt8
```

키를 비밀번호 관리자 같은 안전한 곳에 저장하세요.

Docker가 다시 시작되면 [Swarm의 잠금을 해제](#unlock-a-swarm)해야 합니다. 잠긴 Swarm에서 서비스를 시작하거나 다시 시작하려고 하면 다음과 같은 오류가 발생합니다.

```console
$ sudo service docker restart

$ docker service ls

Error response from daemon: Swarm is encrypted and needs to be unlocked before it can be used. Use "docker swarm unlock" to unlock it.
```

## 기존 Swarm에서 자동 잠금 활성화 또는 비활성화하기

기존 Swarm에서 자동 잠금을 활성화하려면 `autolock` 플래그를 `true`로 설정합니다.

```console
$ docker swarm update --autolock=true

Swarm updated.
To unlock a swarm manager after it restarts, run the `docker swarm unlock`
command and provide the following key:

    SWMKEY-1-+MrE8NgAyKj5r3NcR4FiQMdgu+7W72urH0EZeSmP/0Y

Please remember to store this key in a password manager, since without it you
will not be able to restart the manager.
```

자동 잠금을 비활성화하려면 `--autolock`을 `false`로 설정합니다. 상호 TLS 키와 Raft 로그를 읽고 쓰는 데 사용하는 암호화 키는 디스크에 암호화되지 않은 상태로 저장됩니다. 암호화 키를 암호화하지 않고 저장하는 위험과 각 매니저의 잠금을 해제할 필요 없이 Swarm을 다시 시작하는 편의성 사이에는 절충이 있습니다.

```console
$ docker swarm update --autolock=false
```

이전 키를 사용해 잠그도록 구성된 상태에서 매니저가 내려갈 경우에 대비해, 자동 잠금을 비활성화한 후에도 잠금 해제 키를 잠시 보관하세요.

## Swarm 잠금 해제하기

잠긴 Swarm의 잠금을 해제하려면 `docker swarm unlock`을 사용합니다.

```console
$ docker swarm unlock

Please enter unlock key:
```

Swarm을 잠그거나 키를 교체할 때 생성되어 명령 출력에 표시된 암호화 키를 입력하면 Swarm의 잠금이 해제됩니다.

## 실행 중인 Swarm의 현재 잠금 해제 키 보기

Swarm이 예상대로 실행되다가 매니저 노드를 사용할 수 없게 된 상황을 생각해 보세요. 문제를 해결해 물리 노드를 다시 온라인 상태로 만들었지만, 암호화된 자격 증명과 Raft 로그를 읽으려면 잠금 해제 키를 제공해 매니저의 잠금을 해제해야 합니다.

노드가 Swarm을 떠난 뒤 키가 교체되지 않았고 Swarm에 정상 작동하는 매니저 노드의 쿼럼이 있다면, 인수 없이 `docker swarm unlock-key`를 사용해 현재 잠금 해제 키를 볼 수 있습니다.

```console
$ docker swarm unlock-key

To unlock a swarm manager after it restarts, run the `docker swarm unlock`
command and provide the following key:

    SWMKEY-1-8jDgbUNlJtUe5P/lcr9IXGVxqZpZUXPzd+qzcGp4ZYA

Please remember to store this key in a password manager, since without it you
will not be able to restart the manager.
```

Swarm 노드를 사용할 수 없게 된 후 키가 교체되었고 이전 키에 대한 기록이 없다면, 매니저를 Swarm에서 강제로 내보낸 다음 새 매니저로 다시 참가시켜야 할 수 있습니다.

## 잠금 해제 키 교체하기

잠긴 Swarm의 잠금 해제 키는 정기적으로 교체해야 합니다.

```console
$ docker swarm unlock-key --rotate

Successfully rotated manager unlock key.

To unlock a swarm manager after it restarts, run the `docker swarm unlock`
command and provide the following key:

    SWMKEY-1-8jDgbUNlJtUe5P/lcr9IXGVxqZpZUXPzd+qzcGp4ZYA

Please remember to store this key in a password manager, since without it you
will not be able to restart the manager.
```

!!! warning "Warning"

    잠금 해제 키를 교체할 때는 새 키를 받기 전에 매니저가 내려가더라도 이전 키로 잠금을 해제할 수 있도록 이전 키의 기록을 몇 분 동안 보관하세요.
