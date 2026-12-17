import Link from 'next/link'

import {SITE_URL} from '@/lib/site'

export default function FdFooter() {
  return (
    <footer className="site">
      <div className="wrap fgrid">
        <div>
          <strong>Fans Don&apos;t Let Fans Drive Drunk</strong>
          <p>
            A responsible fan program of TEAM Coalition (Techniques for Effective Alcohol Management), a 501(c)(3) non-profit alliance
            of sports, entertainment and beer industry leaders.
          </p>
        </div>
        <div>
          <h4>TEAM Coalition</h4>
          <a href={SITE_URL + "/"} rel="noopener">teamcoalition.org</a>
          <a href="tel:8772832626">877-2-TEAM-CO (877-283-2626)</a>
          <a href="https://www.facebook.com/FansDontLetFansDriveDrunk" rel="noopener">Facebook</a>
          <a href="https://twitter.com/responsiblefans" rel="noopener">X / Twitter</a>
        </div>
      </div>
      <div className="wrap legal">&copy; TEAM Coalition</div>
    </footer>
  )
}
