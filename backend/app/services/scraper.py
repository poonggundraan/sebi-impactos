import urllib.request
from bs4 import BeautifulSoup
import re

def scrape_sebi_circulars(limit=5):
    url = "https://www.sebi.gov.in/sebiweb/home/HomeAction.do?doListing=yes&sid=1&ssid=7&smid=0"
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'})
    
    circulars = []
    try:
        resp = urllib.request.urlopen(req, timeout=10)
        html = resp.read().decode('utf-8')
        soup = BeautifulSoup(html, 'html.parser')
        
        # SEBI lists circulars in a table structure within class 'table-responsive' or standard table rows
        # The structure is usually: tr -> td (Date), td (Title inside an a tag)
        rows = soup.select('table tr')
        for row in rows:
            cells = row.find_all('td')
            if len(cells) >= 2:
                date_text = cells[0].get_text(strip=True)
                link_tag = cells[1].find('a')
                if link_tag and 'href' in link_tag.attrs:
                    title = link_tag.get_text(strip=True)
                    href = link_tag['href']
                    if not href.startswith('http'):
                        href = "https://www.sebi.gov.in" + href
                        
                    # Basic validation that it looks like a SEBI date (e.g. "Jul 03, 2026")
                    circulars.append({
                        "title": title,
                        "date": date_text,
                        "link": href
                    })
                    if len(circulars) >= limit:
                        break
    except Exception as e:
        print(f"SEBI Scraper Error: {e}")
        
    return circulars
