"""Verify Supabase identity for account-bound rooms without changing network release."""
import re
TOKEN_RE = re.compile(r'^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$')

async def verify_room_account(gateway, join):
    if not gateway.production:
        return False
    token = join.get('accessToken')
    args = {'p_code':join['room'],'p_id':join['id'],'p_secret':join['secret']}
    headers = {'apikey':gateway.supabase_key,'Content-Type':'application/json'}
    if token is not None:
        if not isinstance(token,str) or len(token)>8192 or not TOKEN_RE.fullmatch(token):
            raise ValueError('invalid account token')
        headers['Authorization']='Bearer '+token
        name='redline_bind_room_account_v159'
    else:
        name='redline_room_binding_required_v159'
    async with gateway.http.post(gateway.supabase_url+'/rest/v1/rpc/'+name,json=args,headers=headers) as response:
        value=await response.json(content_type=None)
        if response.status!=200 or type(value) is not bool:
            raise ValueError('account or room verification failed')
    if token is None:
        if value:
            raise ValueError('sign in to reconnect to this account-bound room')
        return False
    if value is not True:
        raise ValueError('account room binding rejected')
    return True
