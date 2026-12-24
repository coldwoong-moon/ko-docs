<!-- 원문: https://git-scm.com/book/en/v2/Appendix-B%3A-Embedding-Git-in-your-Applications-Dulwich | Git (Pro Git) 2판 | 라이선스: CC BY-NC-SA 3.0 | 번역 상태: 완료 -->

# Dulwich

순수 Python으로 구현한 Git인 Dulwich도 있다.
이 프로젝트는 <https://www.dulwich.io/> 에서 호스팅한다.
Git을 직접 호출하지 않고 순수 Python만 사용하여 (로컬과 리모트) Git 저장소에 대한 인터페이스를 제공하는 것이 목표다.
다만 성능을 크게 높여 주는 선택적인 C 확장이 있다.

Dulwich는 Git의 설계를 따라 API를 Plumbing과 Porcelain이라는 두 가지 기본 수준으로 나눈다.

아래는 저수준 API를 사용하여 마지막 커밋의 커밋 메시지에 접근하는 예제다.

```
from dulwich.repo import Repo
r = Repo('.')
r.head()
# '57fbe010446356833a6ad1600059d80b1e731e15'

c = r[r.head()]
c
# <Commit 015fc1267258458901a94d228e39f0a378370466>

c.message
# 'Add note about encoding.\n'
```

고수준 Porcelain API로 커밋 로그를 출력하려면 아래와 같이 한다.

```
from dulwich import porcelain
porcelain.log('.', max_entries=1)

#commit: 57fbe010446356833a6ad1600059d80b1e731e15
#Author: Jelmer Vernooĳ <jelmer@jelmer.uk>
#Date:   Sat Apr 29 2017 23:57:34 +0000
```

## 읽을거리

API 문서와 튜토리얼, 그리고 Dulwich로 특정 작업을 하는 많은 예제를 공식 웹사이트 <https://www.dulwich.io> 에서 볼 수 있다.
