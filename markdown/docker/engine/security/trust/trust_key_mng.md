<!-- 원문: https://docs.docker.com/engine/security/trust/trust_key_mng/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 콘텐츠 신뢰 키 관리하기

이미지 태그의 신뢰는 키를 사용해 관리됩니다. Docker의 콘텐츠 신뢰는 다섯 가지 유형의 키를 사용합니다.

| 키 | 설명 |
|:-----------|:----------- |
| 루트 키(root key) | 이미지 태그에 대한 콘텐츠 신뢰의 루트입니다. 콘텐츠 신뢰를 활성화하면 루트 키를 한 번 만듭니다. 오프라인으로 보관해야 하므로 오프라인 키라고도 합니다. |
| 대상(targets) | 이 키를 사용하면 이미지 태그에 서명하고, 위임된 키나 허용된 위임 경로를 포함한 위임을 관리할 수 있습니다. 이 키가 이미지 저장소에 어떤 태그를 서명해 넣을 수 있는지 결정하므로 저장소 키라고도 합니다. |
| 스냅숏(snapshot) | 이 키는 현재 이미지 태그 모음에 서명해 혼합 및 일치(mix and match) 공격을 방지합니다. |
| 타임스탬프(timestamp) | 이 키를 사용하면 클라이언트 측에서 주기적으로 콘텐츠를 새로 고치지 않아도 Docker 이미지 저장소가 최신성에 대한 보안을 보장할 수 있습니다. |
| 위임(delegation) | 위임 키는 선택적인 태깅 키이며, 대상 키를 공유하지 않고도 이미지 태그 서명을 다른 게시자에게 위임할 수 있게 합니다. |

콘텐츠 신뢰를 활성화한 상태에서 처음으로 `docker push`를 수행하면 이미지 저장소의 루트 키, 대상 키, 스냅숏 키, 타임스탬프 키가 자동으로 생성됩니다.

- 루트 키와 대상 키는 클라이언트 측에서 로컬로 생성되고 저장됩니다.

- 타임스탬프 키와 스냅숏 키는 Docker 레지스트리와 함께 배포된 서명 서버에서 안전하게 생성되고 저장됩니다. 이 키는 인터넷에 직접 노출되지 않는 백엔드 서비스에서 생성되며 저장 시 암호화됩니다. Notary CLI를 사용해 [스냅숏 키를 로컬에서 관리](https://github.com/theupdateframework/notary/blob/master/docs/advanced_usage.md#rotate-keys)하세요.

위임 키는 선택 사항이며 일반적인 `docker` 워크플로의 일부로 생성되지 않습니다. [수동으로 생성해 저장소에 추가](trust_delegation.md#creating-delegation-keys)해야 합니다.

## 암호 문구 선택하기

루트 키와 저장소 키에 선택하는 암호 문구는 모두 무작위로 생성해 비밀번호 관리자에 저장해야 합니다. 저장소 키가 있으면 사용자가 저장소의 이미지 태그에 서명할 수 있습니다. 암호 문구는 저장된 키를 암호화하는 데 사용되며, 노트북을 잃어버리거나 의도치 않게 백업되더라도 개인 키 자료가 위험에 처하지 않도록 합니다.

## 키 백업하기

모든 Docker 신뢰 키는 만들 때 제공한 암호 문구를 사용해 암호화된 상태로 저장됩니다. 그렇더라도 키를 백업하는 위치에 주의해야 합니다. 암호화된 USB 키를 두 개 만드는 것이 좋습니다.

!!! warning "Warning"

    키를 안전하고 보안이 유지되는 위치에 백업하는 것이 매우 중요합니다. 저장소 키는 잃어버려도 복구할 수 있지만 루트 키는 복구할 수 없습니다.

Docker 클라이언트는 키를 `~/.docker/trust/private` 디렉터리에 저장합니다. 키를 백업하기 전에 `tar`를 사용해 아카이브로 묶어야 합니다.

```console
$ umask 077; tar -zcvf private_keys_backup.tar.gz ~/.docker/trust/private; umask 022
```

## 하드웨어 저장 및 서명

Docker 콘텐츠 신뢰는 루트 키를 Yubikey 4에 저장하고 Yubikey 4의 루트 키로 서명할 수 있습니다. Yubikey는 파일 시스템에 저장된 키보다 우선합니다. 콘텐츠 신뢰를 사용해 새 저장소를 초기화하면 Docker Engine은 로컬에서 루트 키를 찾습니다. 키를 찾을 수 없고 Yubikey 4가 있으면 Docker Engine은 Yubikey 4에 루트 키를 만듭니다. 자세한 내용은 [Notary 문서](https://github.com/theupdateframework/notary/blob/master/docs/advanced_usage.md#use-a-yubikey)를 참고하세요.

Docker Engine 1.11 이전에는 이 기능이 실험적 브랜치에만 있었습니다.

## 키 분실

!!! warning "Warning"

    게시자가 키를 잃어버리면 해당 저장소의 이미지에 서명할 수 없게 됩니다. 키를 잃어버린 경우 [Docker Hub 지원팀](mailto:hub-support@docker.com)에 이메일을 보내세요. 다시 말하지만 루트 키를 잃어버리면 복구할 수 없습니다.

키를 잃어버리면 그 이전에 이 저장소의 서명된 태그를 사용한 모든 소비자도 수동으로 조치해야 합니다. 이미지 소비자에게는 영향을 받는 저장소에서 이전에 내려받은 콘텐츠에 대해 다음과 같은 오류가 표시됩니다.

```console
Warning: potential malicious behavior - trust data has insufficient signatures for remote repository docker.io/my/image: valid signatures did not meet threshold
```

이를 해결하려면 새 키로 서명된 새 이미지 태그를 내려받아야 합니다.

## 관련 정보

* [Docker의 콘텐츠 신뢰](index.md)
* [콘텐츠 신뢰를 사용한 자동화](trust_automation.md)
* [콘텐츠 신뢰의 위임](trust_delegation.md)
* [콘텐츠 신뢰 샌드박스에서 실습하기](trust_sandbox.md)
