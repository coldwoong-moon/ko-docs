<!-- 원문: https://git-scm.com/book/en/v2/GitHub-Managing-an-organization | Git (Pro Git) 2판 | 라이선스: CC BY-NC-SA 3.0 | 번역 상태: 완료 -->

# Organization 관리하기

GitHub에는 Organization이라는 계정도 있다.
개인 계정처럼 Organizaiton 계정도 프로젝트 네임스페이스지만 다른 점이 많다.
이 계정은 여러 명이 같은 프로젝트를 관리하는 데 사용하는 그룹 계정이고 사람들을 서브 그룹을 나누어 관리하는 도구도 있다.
이 계정은 “perl” 이나 “rails” 같은 오픈소스 그룹이나 “google” 이나 “twitter” 같은 회사가 사용한다.

## Organization 기초

Organization을 만드는 것은 매우 쉽다. GitHub 페이지 오른쪽 위에 있는 “+” 아이콘을 클릭하고 메뉴에서 “New organization” 을 선택하면 된다.

![.“New organization” 메뉴 아이템.](../../../git/images/neworg.png)

그림 124. .“New organization” 메뉴 아이템.

먼저 이름과 소유자 이메일 주소를 입력해서 Organization 계정을 만든다.
그리고 나서 다른 사람들을 초대한다. 필요하면 공동 소유자로 만들 수 있다.

다 만들면 Organization의 소유자가 된다.
개인 계정과 마찬가지로 Organization도 오픈 소스에는 무료다.

GitHub은 Organization 소유자가 저장소를 Fork 할 때는 어느 계정으로 Fork 하는 것인지 묻는다.
새 저장소를 만들 때도 개인 계정 밑에 만들지 Organization 밑에 만들지 선택할 수 있다.
그리고 소유자는 해당 Organization에 저장소가 생길 때마다 자동으로 “Watching” 상태가 된다.

[아바타](account-setup-and-configuration.md#_personal_avatar)에서 개인 아바타를 올렸던 것처럼 Organization 계정에도 똑같이 아바타를 올릴 수 있다.
계정 랜딩 페이지도 개인 계정과 같다. 가지고 있는 저장소의 목록 페이지가 랜딩 페이지이고 다른 사람들이 볼 수 있다.

Organization 계정이 개인 계정과 다른 점이 있는데 그 점들을 살펴보자.

## 팀

Organization과 개인은 팀을 통해 연결된다. Organization의 사용자와 저장소는 팀으로 관리되고 저장소의 권한 설정도 팀으로 관리한다.

만약 회사에 `frontend`, `backend`, `deployscripts` 이렇게 저장소가 세 개 있다고 하자.
HTML/CSS/JavaScript 개발자는 `frontend` 저장소에 접근 권한이 있어야 한다. 반대로 운영하는 사람들은 `backend` 나 `deployscripts` 같은 저장소에 접근 권한이 있어야 한다.
Organization에서 팀은 저장소에서 함께 일하는 사람을 관리하는 효과적인 도구다.

Organization 페이지는 저장소, 사용자, 팀을 한눈에 보여주는 대시보드다.

![Organization 페이지](../../../git/images/orgs-01-page.png.webp)

그림 125. Organization 페이지

[Organization 페이지](#_org_page) 오른쪽에 있는 'Teams' 사이드바를 클릭하면 팀을 관리하는 페이지로 넘어간다.
다음 페이지에서 팀에 팀원이나 저장소를 추가하고, 설정을 관리하고, 팀의 권한 설정을 할 수 있다.
팀은 저장소에 대해 읽기 전용, 읽고 쓰기, 관리 권한을 가질 수 있다.
[팀 페이지.](#_team_page)에 있는 “Settings” 버튼을 클릭하면 권한 수준을 변경할 수 있다.

![팀 페이지.](../../../git/images/orgs-02-teams.png.webp)

그림 126. 팀 페이지.

누군가를 팀에 초대하면 그 사람에게 초대 메일이 간다.

개인 사용자에 멘션하는 것처럼 팀 `@mentions` 도 사용할 수 있다. `@acmecorp/frontend` 처럼 하면 팀의 모든 멤버가 참여하게 된다.
정확히 누구한테 물어야 할지 모를 때는 그냥 팀 전체에 문의하는 것도 방법이다.

사용자가 속하는 팀의 수는 제한이 없다. 단순히 팀을 권한 관리 용도로 사용하지 마라.
`ux`, `css`, `refactoring` 과 같이 팀은 어떤 질문 등을 관리하기에 좋고 `legal`, `colorblind` 같은 팀은 또 다른 이슈를 처리하는 데 좋다.

## 감사 로그

소유자는 Organization에서 일어나는 모든 정보를 알 수 있다.
'Audit Log' 탭에 보면 저장소에서 일어난 일들의 로그가 있다. 누가 세계 어디에서 무슨 일을 했는지 보여준다.

![감사 로그.](../../../git/images/orgs-03-audit.png.webp)

그림 127. 감사 로그.

소유자는 이 화면에서 누가, 어디서, 무엇을 했는지 걸러 볼 수 있다.
