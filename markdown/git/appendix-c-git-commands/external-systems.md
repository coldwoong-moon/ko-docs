<!-- 원문: https://git-scm.com/book/en/v2/Appendix-C%3A-Git-Commands-External-Systems | Git (Pro Git) 2판 | 라이선스: CC BY-NC-SA 3.0 | 번역 상태: 완료 -->

# 다른 버전 관리 시스템

Git에는 다른 버전 관리 시스템을 지원하는 명령어도 있다.

## git svn

`git svn` 명령은 Git을 Subversion의 클라이언트로 사용하는 명령이다.
그래서 Git으로 Subversion 서버에 있는 커밋을 Checkout 할 수 있다.

[Git과 Subversion](../git-and-other-systems/git-as-a-client.md#_git_svn)에서 자세히 설명한다.

## git fast-import

버전 관리 시스템을 가리지 않고 데이터를 Git으로 가져올 수 있는 다목적 명령어도 있다. 버전 관리 시스템뿐만 아니라 다른 형식으로 관리하던 데이터도 가져올 수 있다. `git fast-import` 명령은 다른 포맷의 데이터를 쉽게 매핑할 수 있게 해준다.

[직접 Importer 만들기](../git-and-other-systems/migrating-to-git.md#_custom_importer)에서 이 명령을 설명한다.
