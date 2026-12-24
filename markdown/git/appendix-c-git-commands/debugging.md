<!-- 원문: https://git-scm.com/book/en/v2/Appendix-C%3A-Git-Commands-Debugging | Git (Pro Git) 2판 | 라이선스: CC BY-NC-SA 3.0 | 번역 상태: 완료 -->

# 디버깅

Git에는 디버깅용 명령어도 있다.
누가 버그를 만들었는지 언제 어디서 생겼는지 찾아내는 데 도움이 된다.

## git bisect

`git bisect` 는 굉장히 유용하다. 이진 탐색 알고리즘을 사용해서 버그나 문제가 생긴 커밋을 쉽게 찾을 수 있다.

이 명령은 [이진 탐색](../git-tools/debugging-with-git.md#_binary_search)에서 잘 설명한다.

## git blame

`git blame` 은 파일의 각 라인을 누가 마지막으로 수정했는지 보여준다.
그래서 특정 코드에 대해 궁금한 게 있을 때 누구에게 물어야 할지 바로 알 수 있다.

이 명령은 [파일 어노테이션(Blame)](../git-tools/debugging-with-git.md#_file_annotation)에서 다룬다.

## git grep

소스 코드에서 스트링이나 정규표현식을 찾을 수 있다. `git grep` 명령을 사용하면 예전 소스 코드까지 찾는다.

[Git Grep](../git-tools/searching.md#_git_grep)에서 이 명령을 설명한다.
