<!-- 원문: https://docs.docker.com/desktop/enterprise/hardened-desktop/namespace-access/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 네임스페이스 접근 제어

**구독:** Business<br>
**대상:** 관리자

네임스페이스 접근 제어를 사용하면 조직 관리자가 조직의 모든 구성원이 Docker Hub의 개인 네임스페이스에 콘텐츠를 푸시할 수 있는지를 제어할 수 있습니다. 이렇게 하면 조직에서 승인되고 관리되는 위치 밖에 이미지를 실수로 게시하는 것을 방지할 수 있습니다.

네임스페이스 접근 제어가 활성화되어 있어도 조직 구성원은 개인 네임스페이스의 이미지를 보고 풀할 수 있으며, 기존의 모든 저장소와 콘텐츠에 계속 접근할 수 있습니다. 그러나 개인 네임스페이스에 새 저장소를 만들거나 새 이미지를 푸시할 수는 없습니다.

!!! important "Important"

    여러 조직에 속한 사용자의 경우, 어느 한 조직에서라도 네임스페이스 접근 제어가 활성화되어 있으면 개인 네임스페이스에 푸시할 수 없고 개인 네임스페이스에 새 저장소를 만들 수도 없습니다.

### 네임스페이스 접근 제어 구성하기

네임스페이스 접근 제어를 구성하려면 다음과 같이 합니다.

1. [Docker Home](https://app.docker.com/)에 로그인하고 왼쪽 위의 계정 드롭다운에서 조직을 선택합니다.
2. **Docker Desktop**을 선택한 다음 **Namespace access**를 선택합니다.
3. 토글을 사용하여 네임스페이스 접근 제어를 활성화하거나 비활성화합니다.
4. **Save changes**를 선택합니다.

네임스페이스 접근 제어를 활성화하면 조직 구성원은 개인 네임스페이스와 기존 저장소를 계속 볼 수 있지만, 새 저장소를 만들거나 기존 저장소에 새 이미지를 푸시할 수 없습니다.

### 접근 제한 확인하기

네임스페이스 접근 제어를 구성한 후 제한이 올바르게 작동하는지 테스트합니다.

개인 네임스페이스의 기존 저장소에 푸시하려고 하면 다음과 같은 오류 메시지가 표시됩니다.

```console
$ docker push <personal-namespace>/<image>:<tag>
Unavailable
authentication required - namespace access restriction from an organization you belong to prevents pushing new content in your personal namespace. Restriction applied by: <organizations>. Please contact your organization administrator
```
