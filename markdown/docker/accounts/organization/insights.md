<!-- 원문: https://docs.docker.com/accounts/organization/insights/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Desktop의 조직 Insights 보기

**구독:** Business<br>
**대상:** 관리자

Insights는 조직 구성원이 Docker Desktop을 어떻게 사용하는지 조직 관리자에게 보여 줍니다. 도입 현황을 추적하고, 버전과 플랫폼의 경향을 파악하고, 빌드와 컨테이너, 이미지, 확장이 어디에서 사용되는지 확인할 때 사용합니다.

!!! tip "Tip"

    [Docker Business로 업그레이드](https://www.docker.com/pricing?ref=Docs&refAction=DocsAdminInsights)한 뒤 조직에서 Insights를 활성화하려면 Docker 계정 담당 팀에 연락해야 합니다.

## 사전 요구 사항

Insights를 사용하려면 다음 요구 사항을 충족해야 합니다.

- Docker Business 구독
- 조직 소유자 또는 회사 소유자 역할
- 관리자가 사용자에게 [로그인을 강제](../../desktop/enterprise/enforce-sign-in/index.md)해야 합니다.
- Docker Desktop 사용자는 [Send usage statistics](../../desktop/enterprise/hardened-desktop/settings-management/settings-reference.md#send-usage-statistics)를 활성화해야 합니다(`analyticsEnabled`). [Settings Management](../../desktop/enterprise/hardened-desktop/settings-management/index.md)로 모든 사용자에게 이 값을 설정할 수 있습니다.

## Insights 보기 {#view-insights-for-organization-users}

1. [Docker Home](https://app.docker.com/)에 로그인하고 조직을 선택합니다.
1. **Docker Desktop**을 선택한 다음 **Desktop insights**를 선택합니다.
1. 기간을 **1 Week**, **1 Month**, **3 Months** 중에서 선택합니다. 데이터는 24~48시간 지연될 수 있습니다. **Last updated**에 동기화 날짜가 표시됩니다.

## Docker Desktop 사용자 데이터 내보내기

1. [Docker Home](https://app.docker.com/)에 로그인하고 조직을 선택합니다.
1. **Docker Desktop**을 선택한 다음 **Desktop insights**를 선택합니다.
1. **Export Docker Desktop users**를 선택합니다. CSV 파일이 자동으로 내려받아집니다. 이 파일에는 표준 [구성원 CSV 필드](manage/members.md#export-a-member-list-csv)와 함께 다음 Insights 열이 포함됩니다.

    | 열                | 설명                                                                                                                                                                                |
    | :--------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
    | Last Logged-in Date    | 브라우저에서 Docker Hub 또는 Docker Home에 마지막으로 로그인한 날짜                                                                                                                                           |
    | Docker Desktop Version | 사용자가 마지막으로 실행한 Docker Desktop 버전                                                                                                                                                    |
    | Last Seen Date         | 사용자가 Docker Desktop을 마지막으로 실행한 시각                                                                                                                                                       |
    | Opted Out Analytics    | 사용자가 [Send usage statistics](../../desktop/enterprise/hardened-desktop/settings-management/settings-reference.md#send-usage-statistics)를 껐는지 여부 |

## 레퍼런스

Insights 대시보드는 Docker Desktop 활동의 각 영역을 다루는 섹션으로 구성됩니다. 값이 예상과 달라 보이거나, 다른 사람에게 지표를 설명해야 하거나, 도입 현황, 빌드 상태, 이미지 사용량에 관한 질문의 답이 어느 섹션에 있는지 판단할 때 다음 표를 참고하세요.

??? note "Docker Desktop users"

    Docker Desktop users 섹션은 조직에서 Docker Desktop을 실행하는 사람이 몇 명이고 그 수가 시간에 따라 어떻게 변하는지 보여 줍니다. 도입 현황을 측정하고 활성 사용자 수에서 빠진 사용자를 찾을 때 사용합니다. 활성 사용자 수에는 분석 데이터를 보내는 사용자만 포함됩니다.

    | 데이터 | 설명 |
    | :--------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
    | Active members | Docker Desktop을 사용했고, 조직의 라이선스 계정이나 조직에 연결된 도메인의 이메일 주소로 로그인한 사용자입니다. |
    | Total org members | Insights 활동 여부와 관계없이 Docker Desktop을 사용한 적이 있는 사용자입니다. |
    | Members opted out of analytics | 분석 데이터 전송을 거부한 조직 구성원입니다. |
    | Registered users | 조직에 연결되지 않은 컴퓨터와 관련된 사용자 중 Docker가 이메일 주소를 수집했고 그 이메일이 조직의 도메인에 속하지 않는 사용자입니다. |
    | Active users (그래프) | 시간에 따른 전체 활성 사용자 수입니다. |

??? note "Builds"

    Builds 섹션은 사용자가 이미지를 얼마나 자주 빌드하는지, 빌드에 시간이 얼마나 걸리는지, 얼마나 많은 빌드가 성공하는지 보여 줍니다. 조직 전체에서 느리거나 실패하는 빌드를 찾고, Docker Desktop 사용량 중 빌드 활동이 차지하는 비중을 가늠할 때 사용합니다.

    | 데이터 | 설명 |
    | :--------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
    | Average build per user | 활성 사용자당 평균 빌드 수입니다. 사용자가 다음 중 하나를 실행할 때마다 빌드로 집계합니다. `docker buildx bake`, `docker buildx build`, `docker buildx f`, `docker builder build`, `docker builder f`, `docker compose build`, `docker image build`. |
    | Average build time | 빌드당 평균 빌드 시간입니다. |
    | Build success rate | 정상적으로 종료된 빌드의 비율입니다. 실패한 빌드는 비정상적으로 종료된 모든 빌드를 뜻합니다. |
    | Total builds (그래프) | 시간에 따른 성공한 빌드와 실패한 빌드의 비교입니다. |

??? note "Containers"

    Containers 섹션은 활성 사용자가 컨테이너를 몇 개나 실행하고 그 활동이 시간에 따라 어떤 추세를 보이는지 보여 줍니다. 조직이 워크로드를 빌드할 때뿐 아니라 실행할 때도 Docker Desktop에 얼마나 의존하는지 확인할 때 사용합니다.

    | 데이터 | 설명 |
    | :------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
    | Total containers run | 활성 사용자가 Docker Desktop GUI, `docker run` 또는 `docker compose`로 실행한 컨테이너입니다. |
    | Average number of containers run | 활성 사용자당 평균 실행 컨테이너 수입니다. |
    | Containers run by active users (그래프) | 시간에 따라 활성 사용자가 실행한 컨테이너입니다. |

??? note "Docker Desktop usage"

    Docker Desktop usage 섹션은 사용자가 어떤 버전, 운영 체제, 인터페이스를 사용하는지 보여 줍니다. 업그레이드를 계획하고, 오래된 버전을 사용하는 사용자를 찾고, 조직이 주로 CLI로 작업하는지 GUI로 작업하는지 파악할 때 사용합니다.

    | 데이터 | 설명 |
    | :-------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
    | Most used version | 조직에서 가장 많이 사용하는 Docker Desktop 버전입니다. |
    | Most used OS | 가장 많이 사용하는 운영 체제입니다. |
    | Versions by active users (그래프) | Docker Desktop 버전별 활성 사용자 수입니다. [Docker Desktop 릴리스 노트](https://docs.docker.com/desktop/release-notes/)를 참고하세요. |
    | Interface by active users (그래프) | 인터페이스별 활성 사용자 수입니다. CLI 사용자는 `docker` 명령을 실행한 사용자입니다. GUI 사용자는 Docker Desktop 그래픽 인터페이스를 사용한 사용자입니다. |

??? note "Docker Hub images"

    Docker Hub images 섹션은 사용자가 어떤 이미지를 얼마나 자주 풀하고 푸시하는지 보여 줍니다. 조직에 가장 중요한 이미지가 무엇인지 확인하고, 사용자가 예상한 출처에서 이미지를 풀하는지 확인할 때 사용합니다. 이미지 데이터는 Docker Hub만 다룹니다. 서드파티 레지스트리와 미러는 제외됩니다.

    | 데이터 | 설명 |
    | :----------------- | :------------------------------------------------------------------------------------------------------ |
    | Total pulled images | 활성 사용자가 풀한 이미지입니다. |
    | Total pushed images | 푸시한 이미지입니다. |
    | Top pulled images | 가장 많이 풀한 이미지와 각 이미지를 풀한 횟수입니다. |

??? note "Extensions"

    Extensions 섹션은 조직에서 Docker Desktop 확장이 얼마나 널리 사용되고 사용자가 어떤 확장을 가장 많이 설치하는지 보여 줍니다. 지원할 가치가 있는 인기 도구를 찾고 예상하지 못한 확장을 발견할 때 사용합니다.

    | 데이터 | 설명 |
    | :---------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------- |
    | Percentage of org with extensions installed | 확장을 하나 이상 설치한 사용자의 비율입니다. |
    | Top extensions installed in the organization | 가장 많이 설치한 확장과 각 확장을 설치한 사용자 수입니다. |

## 다음 단계

- [활동 로그](activity-logs.md): 조직과 저장소 변경 기록
- [Insights FAQ](../../faqs/accounts.md#why-is-insights-data-missing-for-some-users): 누락된 데이터 문제 해결
