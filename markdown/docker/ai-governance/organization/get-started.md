<!-- 원문: https://docs.docker.com/ai-governance/organization/get-started/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 조직 거버넌스 시작하기

**구독:** AI Governance<br>
**대상:** 관리자

이 페이지에서는 첫 정책을 계획하는 단계부터 개발자 컴퓨터에서 정책이 작동하는지 확인하는 단계까지 조직 거버넌스 설정 과정을 안내합니다. 각 단계에서 해야 할 일과 결정할 사항을 설명하고, 전체 안내가 있는 페이지로 연결합니다.

## 시작하기 전에

다음이 필요합니다.

- 조직의 Docker [AI Governance 요금제](../../subscription-billing/plans/ai-governance.md).
- [조직 구성원](../../accounts/organization/manage/members.md)으로 추가된 개발자. 파일럿 팀 같은 개발자 그룹으로 정책 범위를 지정하려면 해당 그룹의 [팀도 만드세요](../../accounts/organization/manage/manage-a-team.md).
- 조직 [소유자](../../security/roles-and-permissions/core-roles.md) 역할 또는 **Governance** 권한이 있는 [사용자 지정 역할](../../security/roles-and-permissions/custom-roles/index.md).
- 로그인을 강제하기 위한, MDM 솔루션이나 그룹 정책 같은 개발자 컴퓨터용 엔드포인트 관리 도구에 대한 접근 권한.

## 1단계: 허용할 항목 계획하기

조직 정책은 기본적으로 거부합니다. 개발자에게 조직 정책이 강제되면 해당 개발자의 샌드박스는 정책이 허용하는 네트워크 대상에만 도달하고, 정책이 허용하는 호스트 경로만 마운트하고, 정책이 허용하는 대로만 MCP 서버를 사용할 수 있습니다. 자세한 내용은 [조직 정책](policies/index.md)을 참고하세요.

누군가에게 거버넌스를 적용하기 전에 해당 사용자의 샌드박스에 무엇이 필요한지 파악하세요.

- AI 제공업체 API, 패키지 레지스트리, 코드 호스트 같은 네트워크 대상.
- 샌드박스가 작업 공간으로 마운트하는 호스트 경로. 기본적으로 `sbx run`은 명령을 실행한 디렉터리를 마운트하므로, 개발자가 프로젝트를 보관하는 디렉터리를 허용하세요. 작업 공간이 허용되지 않으면 샌드박스를 시작할 수 없습니다.
- 개발자가 `sbx mcp add`로 추가하는 MCP 서버. 에이전트가 `sbx` 없이 직접 연결하는 서버는 네트워크 대상이므로, 대신 네트워크 규칙에서 계획하세요.

라이선스를 할당하기 전에 개발자의 컴퓨터에서 `sbx policy log`를 실행하면 샌드박스가 보내는 네트워크 요청을 볼 수 있습니다. 개발자에게 거버넌스가 적용되면 감사 로그가 네트워크 요청, 마운트, MCP 활동을 더 자세히 기록합니다. 샌드박스에 무엇이 필요한지 확실하지 않다면 확신이 있는 규칙으로 파일럿 팀을 시작한 다음, 감사 로그에서 정책이 거부하는 요청을 검토하고 개발자에게 필요한 허용 규칙을 추가하세요. 무언가를 강제하기 전에 조직 전체에서 이 활동을 보려면 감사 전달을 구성하고 AI 거버넌스를 Audit only 모드로 켜세요. 그러면 Docker가 AI Governance 라이선스가 있는 모든 구성원의 활동을 기록합니다. 자세한 내용은 [4단계](#step-4-turn-on-ai-governance)를 참고하세요.

그런 다음 정책 범위를 어떻게 지정할지 결정합니다. 팀 범위 정책이 대상을 허용하더라도 차단하는 거부 규칙처럼 모든 곳에 적용해야 하는 가드레일에는 조직 전체 정책을 사용하고, 일부 팀에만 필요한 접근에는 팀 범위 정책을 사용하세요. 두 정책이 결합되는 예제는 [규칙이 요청을 결정하는 방식](policies/index.md#how-rules-decide-a-request)을 참고하세요. 모든 사용자에게 배포하기 전에 하나의 파일럿 팀부터 시작하도록 계획하세요.

## 2단계: 정책 만들기

[Docker Home](https://app.docker.com)에서 **AI Platform**을 펼치고 **Network access**, **Filesystem access**, **MCP access**에서 정책을 만듭니다. 거버넌스가 적용되는 개발자가 계속 작업할 수 있도록 라이선스를 할당하기 전에 최소한 네트워크 정책과 파일 시스템 정책을 만드세요. 첫 정책의 범위는 파일럿 팀으로 지정합니다.

단계는 [조직 정책 만들고 관리하기](policies/create-manage.md)를 참고하세요.

## 3단계: 감사 전달 구성하기

감사 로그는 개발자의 샌드박스에 대한 정책 결정을 기록합니다. 거버넌스가 적용되는 첫 요청부터 기록이 수집되도록 라이선스를 할당하기 전에 전달을 구성하세요. Docker Home에서 **AI Platform** > **Audit logs**로 이동해 기록을 전달할 위치를 선택합니다. 자세한 내용은 [감사 전달 구성하기](audit/configure.md)를 참고하세요.

## 4단계: AI 거버넌스 켜기

정책은 AI 거버넌스가 강제할 때만 효력이 있습니다. Docker Home에서 **AI Platform** > **Manage**로 이동해 모드를 선택합니다. **Audit only**로 시작해 정책을 강제하지 않고 샌드박스가 하는 일을 기록한 다음, 감사 로그를 검토하고 정책을 조정하세요. 준비가 되면 **Enforce policies**로 전환합니다. 단계는 [AI 거버넌스 켜기](manage-governance.md#turn-on-ai-governance)를 참고하세요.

두 모드 모두 AI Governance 라이선스가 있는 구성원에게만 적용됩니다. 아직 라이선스를 할당하지 않았다면 [5단계](#step-5-assign-licenses)에서 할당할 때까지 Docker는 누구의 활동도 기록하거나 관리하지 않습니다.

기본적으로 AI Governance 라이선스가 없는 구성원은 Docker Sandboxes를 계속 사용할 수 있으며, 조직 정책이 적용되지 않습니다. 대신 [라이선스가 없는 구성원의 Docker Sandboxes 사용을 차단](manage-governance.md#block-members-without-a-license)할지 결정하세요. 차단은 파일럿 팀 밖의 구성원을 포함해 라이선스가 없는 모든 구성원에게 적용되므로, [9단계](#step-9-roll-out-to-more-teams)에서 라이선스를 배포한 후에만 켜는 것이 좋을 수 있습니다.

**Enforce policies**를 선택했다면 같은 페이지에서 [지원 메시지를 구성](manage-governance.md#configure-a-support-message)하는 것도 고려하세요. 개발자는 정책이 요청을 차단하거나 라이선스가 없어 차단될 때 이 메시지를 보게 되므로, 접근 권한을 요청하는 방법을 알려줄 수 있습니다.

## 5단계: 라이선스 할당하기

조직 정책은 AI Governance 라이선스가 있는 구성원에게만 적용됩니다. 먼저 파일럿 팀의 구성원에게 라이선스를 할당하세요. 자세한 내용은 [라이선스 관리하기](../../accounts/organization/manage/manage-licenses.md)를 참고하세요.

AI Governance에 대해 자동 라이선스 할당이 켜져 있으면 Docker Sandboxes에 로그인하는 모든 구성원이 라이선스를 받고 첫 로그인부터 거버넌스가 적용됩니다. 파일럿 기간에는 꺼 두세요.

## 6단계: 로그인 강제하기

로그인을 강제하지 않으면 개발자가 개인 계정으로 Docker Sandboxes에 로그인해 정책을 피할 수 있습니다. 엔드포인트 관리 도구를 사용해 개발자가 속해야 하는 조직을 나열한 강제 구성을 개발자의 컴퓨터에 배포하세요. 자세한 내용은 [로그인 강제하기](sign-in-enforcement.md)를 참고하세요.

## 7단계: Docker Sandboxes 배포하기

개발자에게 아직 Docker Sandboxes가 없다면 첫 로그인부터 거버넌스가 적용되도록 라이선스를 할당하고 로그인을 강제한 후에 배포하세요. 설치 옵션은 [Docker Sandboxes 설치하기](../../sandboxes-cli/install.md)를 참고하세요.

## 8단계: 개발자 컴퓨터에서 확인하기

파일럿 팀에 속한 개발자의 컴퓨터에서 다음 동기화를 기다리지 않고 최신 조직 정책을 바로 가져옵니다.

```console
$ sbx policy refresh
```

조직 정책이 강제되는지 확인합니다. 상태 줄에 조직이 표시되어야 합니다.

```console
$ sbx policy ls
```

정책이 허용하는 대상과 허용하지 않는 대상을 하나씩 확인합니다.

```console
$ sbx policy check network api.anthropic.com
$ sbx policy check network blocked.example.com
```

첫 번째 확인은 `Allowed`를, 두 번째 확인은 `Denied`를 보고해야 합니다. 그런 다음 샌드박스를 실행하고 `sbx policy log`를 사용해 어떤 요청을 보냈고 어떤 규칙이 일치했는지 확인합니다. 자세한 내용은 [정책 상태와 규칙 살펴보기](../local/inspect.md)와 [네트워크 정책 테스트 및 모니터링하기](../local/test-monitor.md)를 참고하세요.

## 9단계: 더 많은 팀에 배포하기

파일럿 팀이 예상대로 작동하면 더 많은 구성원에게 라이선스를 할당하고, 그들의 컴퓨터에 Docker Sandboxes를 배포하고, 정책 범위를 넓히거나 다른 접근이 필요한 팀을 위해 팀 범위 정책을 추가하세요. 거버넌스가 적용되는 개발자가 늘어나는 동안 감사 로그에서 정책이 차단하는 요청을 계속 검토하고, 개발자에게 필요한 허용 규칙을 추가하세요. 변경 사항은 5분 이내에 개발자 컴퓨터에 전달됩니다. 라이선스가 없는 구성원이 Docker Sandboxes를 사용하지 못하게 하려면 [라이선스가 없는 구성원을 차단](manage-governance.md#block-members-without-a-license)하세요. 자세한 내용은 [정책 변경 사항이 개발자에게 전달되는 시점](policies/index.md#when-policy-changes-reach-developers)을 참고하세요.
